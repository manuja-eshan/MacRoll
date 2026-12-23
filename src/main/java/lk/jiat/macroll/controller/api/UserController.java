package lk.jiat.macroll.controller.api;

import com.google.gson.JsonObject;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import lk.jiat.macroll.annotation.IsUser;
import lk.jiat.macroll.dto.UserDTO;
import lk.jiat.macroll.service.CartService;
import lk.jiat.macroll.service.UserService;
import lk.jiat.macroll.util.AppUtil;

@Path("/users")
public class UserController {
    @GET
    @Path("/check-session")
    @Produces(MediaType.APPLICATION_JSON)
    public String checkSession(@Context HttpServletRequest request) {

        JsonObject obj = new JsonObject();
        boolean staus = false;
        HttpSession session = request.getSession(false);

        if (session == null || session.getAttribute("user") == null) {
            staus = true;
        }

        obj.addProperty("loggedIn", staus);

        return AppUtil.GSON.toJson(obj);
    }


    @IsUser
    @Path("/logout")
    @GET
    public Response logout(@Context HttpServletRequest request, @Context HttpServletResponse response) {

        HttpSession httpSession = request.getSession(false);
        if (httpSession != null && httpSession.getAttribute("user") != null) {

            Cookie emailCookie = new Cookie("remember_email", null);
            Cookie passwordCookie = new Cookie("remember_password", null);

            emailCookie.setMaxAge(0);
            passwordCookie.setMaxAge(0);

            emailCookie.setPath("/");
            passwordCookie.setPath("/");

            response.addCookie(emailCookie);
            response.addCookie(passwordCookie);

            httpSession.invalidate();
            return Response.status(Response.Status.OK).build();
        } else {
            System.out.println("else");
            return Response.status(Response.Status.BAD_REQUEST).build();
        }

    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response createNewAccount(String jsonData) {
        UserDTO userDTO = AppUtil.GSON.fromJson(jsonData, UserDTO.class);
        String responseJson = new UserService().addNewUser(userDTO);
        return Response.ok().entity(responseJson).build();
    }

    @Path("/login")
    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response userLogin(String jsonData, @Context HttpServletRequest request, @Context HttpServletResponse response) {
        UserDTO userDTO = AppUtil.GSON.fromJson(jsonData, UserDTO.class);
        String responseJson = new UserService().userLogin(userDTO, request, response);
        // manage session cart and db cart
        new CartService().mergeUserCarts(request);
        return Response.ok().entity(responseJson).build();
    }
}
