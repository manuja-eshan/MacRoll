package lk.jiat.macroll.service;

import com.google.gson.JsonObject;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import lk.jiat.macroll.dto.CartDTO;
import lk.jiat.macroll.entity.Cart;
import lk.jiat.macroll.entity.Stock;
import lk.jiat.macroll.entity.User;
import lk.jiat.macroll.entity.WishList;
import lk.jiat.macroll.util.AppUtil;
import lk.jiat.macroll.util.HibernateUtil;
import lk.jiat.macroll.validation.Validator;
import org.hibernate.HibernateException;
import org.hibernate.Session;
import org.hibernate.Transaction;

import java.util.ArrayList;
import java.util.List;

public class WishListService {

    public String deleteWishListItem(String wishlistId, HttpServletRequest request) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        if (wishlistId == null || wishlistId.isBlank()) {
            message = "Invalid ID format!";
        } else if (!wishlistId.matches(Validator.IS_INTEGER)) {
            message = "Invalid ID format!";
        } else {
            int wId = Integer.parseInt(wishlistId);
            HttpSession httpSession = request.getSession();
            User sessionUser = (User) httpSession.getAttribute("user");
            if (sessionUser != null) {
                // remove from db
                Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
                WishList existingWishlist = hibernateSession.createQuery("FROM WishList c WHERE c.id=:id AND c.user.id=:userId", WishList.class)
                        .setParameter("id", wId)
                        .setParameter("userId", sessionUser.getId())
                        .getSingleResultOrNull();
                if (existingWishlist == null) {
                    message = "Wishlist item not found!";
                } else {
                    Transaction transaction = hibernateSession.beginTransaction();
                    try {
                        hibernateSession.remove(existingWishlist);
                        transaction.commit();
                        status = true;
                        message = "Wishlist item deleted";
                    } catch (HibernateException e) {
                        transaction.rollback();
                    }
                }
            }
        }


        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);
        return AppUtil.GSON.toJson(responseObject);
    }

    public String getAllUserWatchList(HttpServletRequest request) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";
        HttpSession httpSession = request.getSession();
        User sessionUser = (User) httpSession.getAttribute("user");

        if (sessionUser != null) {
            // use db cart
            Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
            List<WishList> wishList = hibernateSession.createQuery("FROM WishList w WHERE w.user.id=:id", WishList.class)
                    .setParameter("id", sessionUser.getId())
                    .getResultList();
            if (wishList.isEmpty()) {
                message = "Your wishlist is empty!";
            } else {
                // genarate cart DTOs
                List<CartDTO> cartDTOList = generateCartDTOs(wishList);
                responseObject.add("wishItems", AppUtil.GSON.toJsonTree(cartDTOList));
                status = true;
                message = "WishList items loading success";
            }

            hibernateSession.close();
        } else {
            status = true;
            message = "login-first";
        }

        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);
        return AppUtil.GSON.toJson(responseObject);
    }

    private List<CartDTO> generateCartDTOs(List<WishList> wishLists) {
        List<CartDTO> cartDTOList = new ArrayList<>();
        Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
        for (WishList cart : wishLists) {
            Stock stock = hibernateSession.find(Stock.class, cart.getStock().getId());

            CartDTO cartDTO = new CartDTO();
            cartDTO.setCartId(cart.getId());
            cartDTO.setStockId(stock.getId());
            cartDTO.setProductTitle(stock.getProduct().getTitle());
            cartDTO.setImages(stock.getProduct().getImages());
            cartDTO.setPrice(stock.getPrice());
            cartDTO.setQty(stock.getQty());
            cartDTO.setSizeValue(stock.getProduct().getSize().getValue());
            cartDTO.setColorValue(stock.getProduct().getColor().getValue());
            cartDTOList.add(cartDTO);
        }
        return cartDTOList;
    }


    public String addToWishList(String sId, HttpServletRequest request) {
        JsonObject respoJsonObject = new JsonObject();
        boolean status = false;
        String message = "";

        if (sId == null || sId.isBlank()) {
            message = "Product ID not found!";
        } else if (!sId.matches(Validator.IS_INTEGER)) {
            message = "Invalid product Id!";
        } else {
            int stockId = Integer.parseInt(sId);
            Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
            Stock stock = hibernateSession.find(Stock.class, stockId);
            if (stock == null) {
                message = "Product not found!";
            } else {
                // stock available
                HttpSession httpSession = request.getSession();
                User user = (User) httpSession.getAttribute("user");
                if (user != null) {
                    // User already logged
                    return loggedUserWishList(stock, httpSession, hibernateSession);
                }else{
                    message = "Please login first";
                }
            }
            hibernateSession.close();
        }

        respoJsonObject.addProperty("status", status);
        respoJsonObject.addProperty("message", message);
        return AppUtil.GSON.toJson(respoJsonObject);
    }

    private String loggedUserWishList(Stock stock, HttpSession httpSession, Session hibernateSession) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";
        User sessionUser = (User) httpSession.getAttribute("user");
        if (sessionUser != null) {
            User dbUser = hibernateSession.find(User.class, sessionUser.getId());
            WishList existingCart = hibernateSession.createQuery("FROM WishList w WHERE w.user=:user AND w.stock=:stock", WishList.class)
                    .setParameter("user", dbUser)
                    .setParameter("stock", stock)
                    .getSingleResultOrNull();
            Transaction transaction = hibernateSession.beginTransaction();
            if (existingCart == null) {
                // new cart item
                existingCart = new WishList();
                existingCart.setUser(dbUser);
                existingCart.setStock(stock);
                hibernateSession.persist(existingCart);
                status = true;
                message = "Product add to wishlist";
            } else {

                status = true;
                message = "User wishlist already added!";

            }
            transaction.commit();
        }

        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);
        return AppUtil.GSON.toJson(responseObject);
    }


}
