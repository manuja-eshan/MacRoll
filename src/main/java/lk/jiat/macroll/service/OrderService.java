package lk.jiat.macroll.service;

import com.google.gson.JsonObject;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.ws.rs.core.Context;
import lk.jiat.macroll.dto.OrderDTO;
import lk.jiat.macroll.dto.ProductDTO;
import lk.jiat.macroll.dto.StockDTO;
import lk.jiat.macroll.entity.*;
import lk.jiat.macroll.util.AppUtil;
import lk.jiat.macroll.util.HibernateUtil;
import lk.jiat.macroll.validation.Validator;
import org.hibernate.HibernateException;
import org.hibernate.Session;
import org.hibernate.Transaction;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;

public class OrderService {
    private StockDTO stockDTO;

    public String getAllUserOrders(@Context HttpServletRequest request) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        HttpSession httpSession = request.getSession(false);
        if (httpSession == null || httpSession.getAttribute("user") == null) {
            message = "Session Expired. Please logged in!";
        } else {
            Session hibernateSession = HibernateUtil.getSessionFactory().openSession();

            List<OrderDTO> orderDTOList = new ArrayList<>();
            List<Order> orderList = hibernateSession.createQuery("FROM Order o ORDER BY o.createdAt DESC", Order.class)
                    .getResultList();


            for (Order order : orderList) {
                User user = order.getUser();

                OrderDTO orderDTO = new OrderDTO();
                orderDTO.setOrderId(order.getId());
                orderDTO.setFirstName(user.getFirstName());
                orderDTO.setLastName(user.getLastName());
                orderDTO.setLastName(user.getLastName());
                orderDTO.setStatusValue(order.getStatus().getValue());

                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd, yyyy");
                orderDTO.setCreatedAt(formatter.format(order.getCreatedAt()));

                List<OrderItem> orderItemList = hibernateSession.createQuery("FROM OrderItem o WHERE o.order=:order", OrderItem.class)
                        .setParameter("order", order)
                        .getResultList();
                int totalItem = 0;
                double totalAmount = 0;

                for (OrderItem orderItem : orderItemList) {
                    totalItem += orderItem.getQty();
                    totalAmount += orderItem.getQty() * orderItem.getStock().getPrice();
                }
                orderDTO.setTotalItem(totalItem);
                orderDTO.setTotalAmount(totalAmount);

                orderDTOList.add(orderDTO);
            }
            hibernateSession.close();
            responseObject.add("orders", AppUtil.GSON.toJsonTree(orderDTOList));
        }
        return AppUtil.GSON.toJson(responseObject);
    }

    public Order createPendingOrder(User user, Session hibernateSession) {
        Status pendingStatus = hibernateSession.createNamedQuery("Status.findByValue", Status.class)
                .setParameter("value", String.valueOf(Status.Type.PENDING))
                .getSingleResult();

        Order order = new Order();
        order.setUser(user);
        order.setStatus(pendingStatus);

        hibernateSession.persist(order);

        List<Cart> cartList = hibernateSession.createQuery("FROM Cart c WHERE c.user=:user", Cart.class)
                .setParameter("user", user)
                .getResultList();
        for (Cart cart : cartList) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setQty(cart.getQty());
            orderItem.setRating(AppUtil.DEFAULT_RATING_VALUE);
            orderItem.setStock(cart.getStock());
            orderItem.setSeller(cart.getStock().getProduct().getSeller());
            hibernateSession.persist(orderItem);
        }
        hibernateSession.beginTransaction().commit();
        return order;
    }

    public void completeOrder(String orderId) {
        int oId = Integer.parseInt(orderId.replaceAll(Validator.NON_DIGIT_PATTERN, ""));

        try (Session hibernateSession = HibernateUtil.getSessionFactory().openSession()) {

            Transaction transaction = hibernateSession.beginTransaction();
            try {
                Order order = hibernateSession.find(Order.class, oId);
                if (order == null) {
                    throw new RuntimeException("Order not found for Order ID: " + oId);
                }
                // update stock quantity
                List<OrderItem> orderItems = order.getOrderItems();
                if (orderItems != null && !orderItems.isEmpty()) {
                    for (OrderItem orderItem : orderItems) {
                        Stock stock = orderItem.getStock();
                        int updatedQty = stock.getQty() - orderItem.getQty();
                        if (updatedQty < 0) {
                            throw new RuntimeException("Insufficient stock for product: " + stock.getProduct().getTitle());
                        }
                        stock.setQty(updatedQty);
                        hibernateSession.merge(stock);
                    }
                }

                // update order status
                Status competedStatus = hibernateSession.createNamedQuery("Status.findByValue", Status.class)
                        .setParameter("value", String.valueOf(Status.Type.COMPLETED))
                        .getSingleResult();
                order.setStatus(competedStatus);
                hibernateSession.merge(order);

                // remove cart items
                List<Cart> cartList = hibernateSession.createQuery("FROM Cart c WHERE c.user=:user", Cart.class)
                        .setParameter("user", order.getUser())
                        .getResultList();
                for (Cart cart : cartList) {
                    hibernateSession.remove(cart); // completely remove from db
                }
                transaction.commit();
            } catch (HibernateException e) {
                transaction.rollback();
            }
        }
    }

    public void failedOrder(String orderId) {
        int oId = Integer.parseInt(orderId.replaceAll(Validator.NON_DIGIT_PATTERN, ""));
        try (Session hibernateSession = HibernateUtil.getSessionFactory().openSession()) {
            Transaction transaction = hibernateSession.beginTransaction();
            try {
                Order order = hibernateSession.find(Order.class, oId);
                if (order == null) {
                    throw new RuntimeException("Order not found for Order ID: " + oId);
                }
                Status rejectedStatus = hibernateSession.createNamedQuery("Status.findByValue", Status.class)
                        .setParameter("value", String.valueOf(Status.Type.REJECTED))
                        .getSingleResult();
                order.setStatus(rejectedStatus);
                hibernateSession.merge(order);
                transaction.commit();
            } catch (HibernateException e) {
                throw new RuntimeException("Failed to reject order: " + oId);
            }
        }
    }

    public String verifyOrderDetails(String orderId) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";
        int oId = Integer.parseInt(orderId.replaceAll(Validator.NON_DIGIT_PATTERN, ""));
        Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
        Order order = hibernateSession.find(Order.class, oId);
        if (order == null) {
            message = "Incorrect oder details. Please check credentials!";
        } else {
            if (order.getStatus().getValue().equals(String.valueOf(Status.Type.COMPLETED))) {
                status = true;
            }
        }
        hibernateSession.close();
        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);
        return AppUtil.GSON.toJson(responseObject);
    }
}


