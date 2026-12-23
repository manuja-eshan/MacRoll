package lk.jiat.macroll.controller.api;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import lk.jiat.macroll.annotation.IsUser;
import lk.jiat.macroll.service.OrderService;
import lk.jiat.macroll.service.ProductService;

@Path("/orders")
public class OrderController {
    private final OrderService orderService = new OrderService();


    @IsUser
    @Path("/all")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response loadAllUserOrders(@Context HttpServletRequest request) {
        String responseJson = orderService.getAllUserOrders(request);
        return Response.ok().entity(responseJson).build();
    }

    @Path("/verify-order")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response verifyOrder(@QueryParam("orderId") String orderId){
        String responseJson = orderService.verifyOrderDetails(orderId);
        return Response.ok().entity(responseJson).build();
    }
}
