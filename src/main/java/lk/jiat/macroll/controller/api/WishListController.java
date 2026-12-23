package lk.jiat.macroll.controller.api;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import lk.jiat.macroll.service.WishListService;

@Path("/wish-list")
public class WishListController {
    private final WishListService wishListService = new WishListService();

    @Path("/remove-wishlist/{wishlistId}")
    @DELETE
    @Produces(MediaType.APPLICATION_JSON)
    public Response removeWishListItem(@PathParam("wishlistId") String wishlistId, @Context HttpServletRequest request){
        String responseJson = wishListService.deleteWishListItem(wishlistId, request);
        return Response.ok().entity(responseJson).build();
    }

    @Path("/all-wish-list")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response loadAllWishList(@Context HttpServletRequest request){
        String responseJson = wishListService.getAllUserWatchList(request);
        return Response.ok().entity(responseJson).build();
    }

    @Path("/add-to-wishlist")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response addToCart(@QueryParam("sId") String sId, @Context HttpServletRequest request){
        String responseJson = wishListService.addToWishList(sId, request);
        return Response.ok().entity(responseJson).build();
    }
}
