package lk.jiat.macroll.controller.api;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import lk.jiat.macroll.annotation.IsUser;
import lk.jiat.macroll.dto.SellerDTO;
import lk.jiat.macroll.dto.UserDTO;
import lk.jiat.macroll.service.ProfileService;
import lk.jiat.macroll.service.SellerService;
import lk.jiat.macroll.service.UserService;
import lk.jiat.macroll.util.AppUtil;

@Path("/profiles")
public class ProfileController {
    private final ProfileService profileService = new ProfileService();

    @Path("/primary-address/{addressId}")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response makePrimaryAddress(@PathParam("addressId") String addressId, @Context HttpServletRequest request){
        String responseJson = profileService.makePrimaryAddress(addressId, request);
        return Response.ok().entity(responseJson).build();
    }

    @Path("/remove-address/{addressId}")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response removeAddress(@PathParam("addressId") String addressId, @Context HttpServletRequest request){
        String responseJson = profileService.deleteAddress(addressId, request);
        return Response.ok().entity(responseJson).build();
    }

    @IsUser
    @POST
    @Path("/create-seller")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response createSellerAccount(String jsonData,@Context HttpServletRequest request) {
        SellerDTO sellerDTO = AppUtil.GSON.fromJson(jsonData, SellerDTO.class);
        String responseJson = new SellerService().createSellerAccount(sellerDTO, request);
        return Response.ok().entity(responseJson).build();
    }

    @IsUser
    @Path("/addresses")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response loadAddresses(@Context HttpServletRequest request) {
        String responseJson = profileService.loadUserAddresses(request);
        return Response.ok().entity(responseJson).build();
    }

    @IsUser
    @Path("/update-profile")
    @PUT
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response updateUserProfile(String jsonData, @Context HttpServletRequest request) {
        UserDTO userDTO = AppUtil.GSON.fromJson(jsonData, UserDTO.class);
        String responseJson = profileService.updateProfile(userDTO, request);
        return Response.ok().entity(responseJson).build();
    }

    @IsUser
    @Path("/user-profile")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response loadUserProfile(@Context HttpServletRequest request) {
        String responseJson = profileService.userProfile(request);
        return Response.ok().entity(responseJson).build();
    }
}
