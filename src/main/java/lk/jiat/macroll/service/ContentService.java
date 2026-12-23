package lk.jiat.macroll.service;

import com.google.gson.JsonObject;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.ws.rs.core.Context;
import lk.jiat.macroll.dto.OrderDTO;
import lk.jiat.macroll.dto.ProductDTO;
import lk.jiat.macroll.dto.StockDTO;
import lk.jiat.macroll.entity.*;
import lk.jiat.macroll.util.AppUtil;
import lk.jiat.macroll.util.HibernateUtil;
import org.hibernate.Session;
import org.hibernate.query.Query;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;

public class ContentService {
    private static final int FIRST_RESULT = 0;
    private static final int MAX_RESULT = 10;

    public String checkSeller(@Context HttpServletRequest request){
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        HttpSession httpSession = request.getSession(false);
        if (httpSession == null || httpSession.getAttribute("user") == null) {
            message = "Session Expired. Please logged in!";
        } else {
            User sessionUser = (User) httpSession.getAttribute("user");
            Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
            Seller seller = hibernateSession.createQuery("FROM Seller s WHERE s.user=:user", Seller.class)
                    .setParameter("user", sessionUser)
                    .getSingleResultOrNull();
            if (seller == null) {
                status = true;
                message = "Not a seller account.";
            } else {
                if (!seller.getStatus().getValue().equals(String.valueOf(Status.Type.APPROVED))) {
                    status = true;
                    message = "Not approved account.";
                } else {
                    status = true;
                    message = "Approved account.";
                }
            }
            hibernateSession.close();
        }

        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);

        return AppUtil.GSON.toJson(responseObject);
    }

    public String loadProductData() {
        JsonObject responseObject = new JsonObject();
        Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
        // load all brands
        List<Brand> brands = hibernateSession.createQuery("FROM Brand b", Brand.class).getResultList();
        List<JsonObject> brandList = ContentService.brands(brands);
        // load all conditions
        List<Category> qualityList = hibernateSession.createQuery("FROM Category q", Category.class).getResultList();

        // load all colors
        List<Color> colorList = hibernateSession.createQuery("FROM Color c", Color.class).getResultList();

        // load all storages
        List<Size> storageList = hibernateSession.createQuery("FROM Size s", Size.class).getResultList();

        // load min/max price
        Double minPrice = hibernateSession.createQuery("SELECT MIN(s.price) FROM Stock s", Double.class).uniqueResult();
        Double maxPrice = hibernateSession.createQuery("SELECT MAX(s.price) FROM Stock s", Double.class).uniqueResult();

        // load products
        Status approvedStatus = hibernateSession.createNamedQuery("Status.findByValue", Status.class)
                .setParameter("value", String.valueOf(Status.Type.APPROVED))
                .uniqueResult();
        Query<Stock> query = hibernateSession.createQuery("FROM Stock s WHERE s.status =:status ORDER BY s.id DESC", Stock.class)
                .setParameter("status", approvedStatus);
        // get product count
        responseObject.addProperty("allProductCount", query.getResultList().size());
        // filter product
        query.setFirstResult(ContentService.FIRST_RESULT);
        query.setMaxResults(ContentService.MAX_RESULT);
        List<Stock> stockList = query.getResultList();
        List<ProductDTO> productList = new ArrayList<>();
        for (Stock s : stockList) {
            ProductDTO productDTO = new ProductDTO();
            productDTO.setProductId(s.getProduct().getId());
            productDTO.setTitle(s.getProduct().getTitle());
            productDTO.setImages(s.getProduct().getImages());
            productDTO.setPrice(s.getPrice());
            productList.add(productDTO);
        }
        hibernateSession.close();

        // attach results to the response object
        responseObject.add("brandList", AppUtil.GSON.toJsonTree(brandList));
        responseObject.add("qualityList", AppUtil.GSON.toJsonTree(qualityList));
        responseObject.add("colorList", AppUtil.GSON.toJsonTree(colorList));
        responseObject.add("storageList", AppUtil.GSON.toJsonTree(storageList));
        responseObject.add("productList", AppUtil.GSON.toJsonTree(productList));
        responseObject.addProperty("minPrice", minPrice);
        responseObject.addProperty("maxPrice", maxPrice);

        return AppUtil.GSON.toJson(responseObject);
    }

    public String loadNewArrivalProducts() {
        JsonObject responseObject = new JsonObject();
        Session hibernateSession = HibernateUtil.getSessionFactory().openSession();

        List<ProductDTO> productDTOList = new ArrayList<>();
        List<Stock> stockList = hibernateSession.createQuery("FROM Stock s ORDER BY s.createdAt DESC", Stock.class)
                .setMaxResults(ContentService.MAX_RESULT)
                .getResultList();

        for (Stock stock : stockList) {
            Product product = stock.getProduct();
            ProductDTO productDTO = new ProductDTO();
            productDTO.setProductId(product.getId());
            productDTO.setTitle(product.getTitle());
            productDTO.setColorId(product.getColor().getId());
            productDTO.setColorValue(product.getColor().getValue());
            productDTO.setBrandName(product.getModel().getBrand().getName());
            productDTO.setImages(product.getImages());
            productDTO.setStockId(stock.getId());
            productDTO.setQty(stock.getQty());
            productDTO.setPrice(stock.getPrice());
            productDTOList.add(productDTO);
        }

        hibernateSession.close();
        responseObject.add("newArrivals", AppUtil.GSON.toJsonTree(productDTOList));
        return AppUtil.GSON.toJson(responseObject);
    }

    public String loadProductSpecifications() {
        JsonObject responseObject = new JsonObject();
        Session hibernateSession = HibernateUtil.getSessionFactory().openSession();

        List<Size> sizeList = hibernateSession.createQuery("FROM Size s", Size.class)
                .getResultList();
        responseObject.add("sizes", AppUtil.GSON.toJsonTree(sizeList));

        List<Color> colorList = hibernateSession.createQuery("FROM Color c", Color.class)
                .getResultList();
        responseObject.add("colors", AppUtil.GSON.toJsonTree(colorList));

        List<Category> categoryList = hibernateSession.createQuery("FROM Category q", Category.class)
                .getResultList();
        responseObject.add("categories", AppUtil.GSON.toJsonTree(categoryList));

        hibernateSession.close();
        return AppUtil.GSON.toJson(responseObject);
    }

    public String loadBrandDetails() {
        JsonObject responseObject = new JsonObject();
        Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
        List<Brand> brandList = hibernateSession.createQuery("FROM Brand  b", Brand.class).getResultList();
        responseObject.add("brands", AppUtil.GSON.toJsonTree(ContentService.brands(brandList)));
        hibernateSession.close();
        return AppUtil.GSON.toJson(responseObject);
    }

    public String loadModelDetails(int id) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        if (id <= 0) {
            message = "Please select a brand!";
        } else {
            Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
            Brand brand = hibernateSession.find(Brand.class, id);
            if (brand == null) {
                message = "Please provide correct brand!";
            } else {
                List<Model> modelList = hibernateSession.createQuery("FROM Model m WHERE m.brand=:brand", Model.class)
                        .setParameter("brand", brand)
                        .getResultList();
                if (modelList.isEmpty()) {
                    message = "No models found!";
                } else {
                    responseObject.add("models", AppUtil.GSON.toJsonTree(ContentService.models(modelList)));
                    status = true;
                    message = "Models data loading successful";
                }
            }
            hibernateSession.close();
        }

        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);
        return AppUtil.GSON.toJson(responseObject);
    }

    private static List<JsonObject> models(List<Model> modelList) {
        List<JsonObject> brandJson = new ArrayList<>();
        for (Model b : modelList) {
            JsonObject obj = new JsonObject();
            obj.addProperty("id", b.getId());
            obj.addProperty("name", b.getName());
            brandJson.add(obj);
        }
        return brandJson;
    }

    public static List<JsonObject> brands(List<Brand> brandList) {
        List<JsonObject> brandJson = new ArrayList<>();
        for (Brand b : brandList) {
            JsonObject obj = new JsonObject();
            obj.addProperty("id", b.getId());
            obj.addProperty("name", b.getName());
            obj.addProperty("url", b.getUrl());
            brandJson.add(obj);
        }
        return brandJson;
    }

}
