package lk.jiat.macroll.controller.api;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import lk.jiat.macroll.annotation.IsUser;
import lk.jiat.macroll.dto.CheckoutRequestDTO;
import lk.jiat.macroll.service.CheckoutService;
import lk.jiat.macroll.util.AppUtil;

@Path("/checkouts")
public class CheckoutController {
    private final CheckoutService checkoutService = new CheckoutService();

    @IsUser
    @Path("/re-checkout/{orderId}")
    @GET
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response reCheckout(@PathParam("orderId") String orderId, @Context HttpServletRequest request){
        String responseJson = checkoutService.reCheckout(orderId,request);
        return  Response.ok().entity(responseJson).build();
    }

    @IsUser
    @Path("/user-checkout")
    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response userCheckout(String requestData,@Context HttpServletRequest request){
        CheckoutRequestDTO checkoutRequestDTO = AppUtil.GSON.fromJson(requestData, CheckoutRequestDTO.class);
        String responseJson = checkoutService.processCheckout(checkoutRequestDTO, request);
        return  Response.ok().entity(responseJson).build();
    }

    @IsUser
    @Path("/user-checkout-data")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response loadUserCheckoutData(@Context HttpServletRequest request) {
        String responseJson = checkoutService.getCheckoutData(request);
        return Response.ok().entity(responseJson).build();
    }
}
