package lk.jiat.macroll.service;

import com.google.gson.JsonObject;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.ws.rs.core.Context;
import lk.jiat.macroll.dto.SellerDTO;
import lk.jiat.macroll.entity.*;
import lk.jiat.macroll.util.AppUtil;
import lk.jiat.macroll.util.HibernateUtil;
import lk.jiat.macroll.validation.Validator;
import org.hibernate.HibernateException;
import org.hibernate.Session;
import org.hibernate.Transaction;

import java.util.List;

public class SellerService {
    public String createSellerAccount(SellerDTO sellerDTO, @Context HttpServletRequest request) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        if (sellerDTO.getCompanyName() == null) {
            message = "Shop name is required!";
        } else if (sellerDTO.getCompanyName().isBlank()) {
            message = "Shop name can not be empty!";
        } else if (sellerDTO.getCompanyEmail() == null) {
            message = "Business email is required!";
        } else if (sellerDTO.getCompanyEmail().isBlank()) {
            message = "Business email can not be empty!";
        } else if (!sellerDTO.getCompanyEmail().matches(Validator.EMAIL_VALIDATION)) {
            message = "Please provide valid business email address!";
        } else if (sellerDTO.getCompanyMobile() == null || sellerDTO.getCompanyMobile().isBlank()) {
            message = "Mobile is required!";
        } else if (!sellerDTO.getCompanyMobile().matches(Validator.MOBILE_VALIDATION)) {
            message = "Enter valid mobile number!";
        } else if (sellerDTO.getCompanyTypeId() <= 0) {
            message = "Invalid business type. Please select a correct business type!";
        } else if (!sellerDTO.isTermsCheck()) {
            message = "Agree to the Seller Terms & Conditions and Privacy Policy.";
        } else {
            HttpSession httpSession = request.getSession(false);
            if (httpSession == null) {
                message = "Session expired! Please logged in";
            } else if (httpSession.getAttribute("user") == null) {
                message = "Please logged in";
            } else {
                User sessionUser = (User) httpSession.getAttribute("user");
                Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
                Seller seller = hibernateSession.createQuery("FROM Seller s WHERE s.user=:user", Seller.class)
                        .setParameter("user", sessionUser)
                        .getSingleResultOrNull();
                if (seller != null) {
                    message = "The requested profile is already have a seller account.";
                } else {
                    User dbUser = hibernateSession.find(User.class, sessionUser.getId());

                    Seller s = new Seller();
                    s.setCompanyName(sellerDTO.getCompanyName());
                    s.setCompanyEmail(sellerDTO.getCompanyEmail());
                    s.setCompanyMobile(sellerDTO.getCompanyMobile());

                    BusinessType businessType = hibernateSession.createQuery("FROM BusinessType b WHERE b.id=:id", BusinessType.class)
                            .setParameter("id", sellerDTO.getCompanyTypeId())
                            .getSingleResult();

                    s.setBusinessType(businessType);

                    Status pendingStatus = hibernateSession.createNamedQuery("Status.findByValue", Status.class)
                            .setParameter("value", String.valueOf(Status.Type.PENDING)).getSingleResult();

                    s.setStatus(pendingStatus);
                    s.setUser(dbUser);

                    Transaction transaction = hibernateSession.beginTransaction();

                    try {
                        hibernateSession.persist(s);
                        transaction.commit();

                        status = true;
                        message = "Seller account created successfully.";


                    } catch (HibernateException e) {
                        transaction.rollback();
                        message = "Account creation failed. Please try again!";
                    }
                }
                hibernateSession.close();
            }
        }

        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);
        return AppUtil.GSON.toJson(responseObject);
    }

    public String loadAllBusinessType() {
        JsonObject responseObject = new JsonObject();

        Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
        List<BusinessType> typeList = hibernateSession.createQuery("FROM BusinessType b", BusinessType.class).getResultList();
        responseObject.add("types", AppUtil.GSON.toJsonTree(typeList));
        hibernateSession.close();

        return AppUtil.GSON.toJson(responseObject);
    }
}
