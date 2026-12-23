package lk.jiat.macroll.service;

import com.google.gson.JsonObject;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.ws.rs.core.Context;
import lk.jiat.macroll.dto.AdminDTO;
import lk.jiat.macroll.entity.Admin;
import lk.jiat.macroll.entity.Status;
import lk.jiat.macroll.entity.User;
import lk.jiat.macroll.util.AppUtil;
import lk.jiat.macroll.util.HibernateUtil;
import lk.jiat.macroll.validation.Validator;
import org.hibernate.Session;

public class AdminService {
    public String adminLogin(AdminDTO adminDTO, @Context HttpServletRequest request) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        ///  login handling code | user authentication part-start
        if (adminDTO.getEmail() == null) {
            message = "Email is required!";
        } else if (adminDTO.getEmail().isBlank()) {
            message = "Email address can not be empty!";
        } else if (!adminDTO.getEmail().matches(Validator.EMAIL_VALIDATION)) {
            message = "Please provide valid email address!";
        } else if (adminDTO.getPassword() == null) {
            message = "Password is required!";
        } else if (adminDTO.getPassword().isBlank()) {
            message = "Password can not be empty!";
        } else if (!adminDTO.getPassword().matches(Validator.PASSWORD_VALIDATION)) {
            message = "Please provide valid password. \n " +
                    "The password must be at least 8 characters long and include at least one uppercase letter, " +
                    "one lowercase letter, one digit, and one special character";
        } else {
            Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
            Admin singleAdmin = hibernateSession.createNamedQuery("Admin.getByEmail", Admin.class)
                    .setParameter("email", adminDTO.getEmail())
                    .getSingleResultOrNull();
            if (singleAdmin == null) { // not found
                message = "Please check your login credentials!";
            } else {
                if (!singleAdmin.getPassword().equals(adminDTO.getPassword())) {
                    message = "Something went wrong. Please check your login credentials!";
                } else {
                    Status verifiedStatus = hibernateSession.createNamedQuery("Status.findByValue", Status.class)
                            .setParameter("value", String.valueOf(Status.Type.VERIFIED))
                            .getSingleResult();
                    if (!singleAdmin.getStatus().equals(verifiedStatus)) {
                        message = "Your account is not verified. Please verify first!";
                    } else {
                        HttpSession httpSession = request.getSession();
                        httpSession.setAttribute("admin", singleAdmin);
                        status = true;
                        message = "Login successful";
                    }
                }
            }
            hibernateSession.close();
        }
        ///  login handling code | user authentication part-end


        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);
        return AppUtil.GSON.toJson(responseObject);
    }
}
