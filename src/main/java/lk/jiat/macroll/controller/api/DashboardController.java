package lk.jiat.macroll.controller.api;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import lk.jiat.macroll.annotation.IsAdmin;
import lk.jiat.macroll.service.ContentService;
import lk.jiat.macroll.service.DashboardService;
import lk.jiat.macroll.service.ProductService;

@Path("/dashboard-data")
public class DashboardController {
    @IsAdmin
    @Path("/all-users")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response loadAllUserProducts(@Context HttpServletRequest request) {
        String responseJson = new DashboardService().getAllUsers(request);
        return Response.ok().entity(responseJson).build();
    }

    @IsAdmin
    @Path("/all-orders")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response loadAllOrders(@Context HttpServletRequest request) {
        String responseJson = new DashboardService().getAllOrders(request);
        return Response.ok().entity(responseJson).build();
    }

    @IsAdmin
    @Path("/admin-dashboard")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response loadDashboardData(){
        String responseJson = new DashboardService().loadDashboardData();
        return Response.ok().entity(responseJson).build();
    }

    @IsAdmin
    @Path("/recent-orders")
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response loadRecentOrders(){
        String responseJson = new DashboardService().loadRecentOrders();
        return Response.ok().entity(responseJson).build();
    }
}
