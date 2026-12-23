package lk.jiat.macroll.service;

import com.google.gson.JsonObject;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.ws.rs.core.Context;
import lk.jiat.macroll.dto.*;
import lk.jiat.macroll.entity.*;
import lk.jiat.macroll.util.AppUtil;
import lk.jiat.macroll.util.HibernateUtil;
import org.hibernate.Session;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;

public class DashboardService {
    private static final int MAX_RESULT = 5;

    public String getAllUsers(@Context HttpServletRequest request) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        HttpSession httpSession = request.getSession(false);
        if (httpSession == null || httpSession.getAttribute("admin") == null) {
            message = "Session Expired. Please logged in!";
        } else {
            Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
            List<User> userList = hibernateSession.createQuery("FROM User u", User.class)
                    .getResultList();

            List<UserDTO> userDTOList = new ArrayList<>();
            for (User user : userList) {
                UserDTO userDTO = new UserDTO();
                userDTO.setId(user.getId());
                userDTO.setFirstName(user.getFirstName());
                userDTO.setLastName(user.getLastName());
                userDTO.setEmail(user.getEmail());

                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd yyyy");
                userDTO.setSinceAt(formatter.format(user.getCreatedAt()));

                userDTO.setStatusValue(user.getStatus().getValue());

                userDTOList.add(userDTO);
            }
            responseObject.add("users", AppUtil.GSON.toJsonTree(userDTOList));
            status = true;
            message = "Users loading successful";


            hibernateSession.close();
        }

        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);

        return AppUtil.GSON.toJson(responseObject);
    }

    public String getAllOrders(@Context HttpServletRequest request) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        HttpSession httpSession = request.getSession(false);
        if (httpSession == null || httpSession.getAttribute("admin") == null) {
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
                orderDTO.setEmail(user.getEmail());
                orderDTO.setStatusValue(order.getStatus().getValue());

                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd, yyyy");
                orderDTO.setCreatedAt(formatter.format(order.getCreatedAt()));

                List<OrderItem> orderItemList = hibernateSession.createQuery("FROM OrderItem o WHERE o.order=:order", OrderItem.class)
                        .setParameter("order", order)
                        .getResultList();
                int totalItem = 0;
                double totalAmount = 0;

                List<OrderItemDTO> itemsDTOList = new ArrayList<>();

                for (OrderItem orderItem : orderItemList) {
                    totalItem += orderItem.getQty();
                    double itemPrice = orderItem.getStock().getPrice();
                    totalAmount += orderItem.getQty() * itemPrice;

                    OrderItemDTO itemDTO = new OrderItemDTO();


                    itemDTO.setName(orderItem.getStock().getProduct().getTitle());
                    itemDTO.setSeller(orderItem.getStock().getProduct().getSeller().getCompanyName());

                    itemDTO.setQty(orderItem.getQty());
                    itemDTO.setPrice(itemPrice);

                    itemsDTOList.add(itemDTO);
                }
                orderDTO.setTotalItem(totalItem);
                orderDTO.setTotalAmount(totalAmount);

                orderDTO.setItems(itemsDTOList);
                orderDTOList.add(orderDTO);
            }

            responseObject.add("orders", AppUtil.GSON.toJsonTree(orderDTOList));

            status = true;
            message = "Users loading successful";

            hibernateSession.close();
        }

        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);

        return AppUtil.GSON.toJson(responseObject);
    }

    public String loadDashboardData() {

        JsonObject responseObject = new JsonObject();

        try (Session session = HibernateUtil.getSessionFactory().openSession()) {

            Long ordersCount = session.createQuery(
                            "SELECT COUNT(o.id) FROM Order o", Long.class)
                    .getSingleResult();

            Long usersCount = session.createQuery(
                            "SELECT COUNT(u.id) FROM User u", Long.class)
                    .getSingleResult();

            Long productsCount = session.createQuery(
                            "SELECT COUNT(p.id) FROM Product p", Long.class)
                    .getSingleResult();

            Long sellersCount = session.createQuery(
                            "SELECT COUNT(s.id) FROM Seller s", Long.class)
                    .getSingleResult();

            responseObject.addProperty("ordersCount", ordersCount);
            responseObject.addProperty("usersCount", usersCount);
            responseObject.addProperty("productsCount", productsCount);
            responseObject.addProperty("sellersCount", sellersCount);

        } catch (Exception e) {
            e.printStackTrace();
            responseObject.addProperty("status", false);
            responseObject.addProperty("message", "Error loading dashboard data");
            return AppUtil.GSON.toJson(responseObject);
        }

        responseObject.addProperty("status", true);
        return AppUtil.GSON.toJson(responseObject);
    }

    public String loadRecentOrders() {
        JsonObject responseObject = new JsonObject();
        Session hibernateSession = HibernateUtil.getSessionFactory().openSession();

        List<OrderDTO> orderDTOList = new ArrayList<>();
        List<Order> orderList = hibernateSession.createQuery("FROM Order o ORDER BY o.createdAt DESC", Order.class)
                .setMaxResults(DashboardService.MAX_RESULT)
                .getResultList();


        for (Order order : orderList) {
            User user = order.getUser();

            OrderDTO orderDTO = new OrderDTO();
            orderDTO.setOrderId(order.getId());
            orderDTO.setFirstName(user.getFirstName());
            orderDTO.setLastName(user.getLastName());
            orderDTO.setLastName(user.getLastName());
            orderDTO.setStatusValue(order.getStatus().getValue());

            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd yyyy");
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
        responseObject.add("recentOrders", AppUtil.GSON.toJsonTree(orderDTOList));
        return AppUtil.GSON.toJson(responseObject);
    }
}
