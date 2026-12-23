package lk.jiat.macroll.service;

import com.google.gson.JsonObject;
import lk.jiat.macroll.entity.Brand;
import lk.jiat.macroll.dto.ProductDTO;
import lk.jiat.macroll.entity.*;
import lk.jiat.macroll.util.AppUtil;
import lk.jiat.macroll.util.HibernateUtil;
import lk.jiat.macroll.validation.Validator;
import org.hibernate.Session;
import org.hibernate.query.Query;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class AdvancedSearchService {
    public String getCategorySearchData(String catId, String catName) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        if (catId != null && catName != null) {
            if (!catId.matches(Validator.IS_INTEGER)) {
                message = "Invalid category id!";
            } else if (catName.isEmpty()) {
                message = "Category name con not be empty!";
            } else {
                int categoryId = Integer.parseInt(catId);
                Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
                Category category = hibernateSession.find(Category.class, categoryId);

                Status approvedStatus = hibernateSession.createNamedQuery("Status.findByValue", Status.class)
                        .setParameter("value", String.valueOf(Status.Type.APPROVED))
                        .uniqueResult();

                Query<Stock> stockQuery = hibernateSession.createQuery("FROM Stock s WHERE s.product.category=:category AND s.status=:status", Stock.class)
                        .setParameter("category", category)
                        .setParameter("status", approvedStatus);
                List<ProductDTO> productDTOList = generateProductDTO(stockQuery);
                responseObject.addProperty("allProductCount",stockQuery.getResultList().size());
                responseObject.add("productList", AppUtil.GSON.toJsonTree(productDTOList));
                status = true;
                hibernateSession.close();
            }
        }

        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);
        return AppUtil.GSON.toJson(responseObject);
    }

    public String getBrandSearchData(String brId, String brandName) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        if (brId != null && brandName != null) {
            if (!brId.matches(Validator.IS_INTEGER)) {
                message = "Invalid brand id!";
            } else if (brandName.isEmpty()) {
                message = "Brand name con not be empty!";
            } else {
                int brandId = Integer.parseInt(brId);
                Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
                Brand brand = hibernateSession.find(Brand.class, brandId);

                Status approvedStatus = hibernateSession.createNamedQuery("Status.findByValue", Status.class)
                        .setParameter("value", String.valueOf(Status.Type.APPROVED))
                        .uniqueResult();

                Query<Stock> stockQuery = hibernateSession.createQuery("FROM Stock s WHERE s.product.model.brand=:brand AND s.status=:status", Stock.class)
                        .setParameter("brand", brand)
                        .setParameter("status", approvedStatus);
                List<ProductDTO> productDTOList = generateProductDTO(stockQuery);
                responseObject.addProperty("allProductCount",stockQuery.getResultList().size());
                responseObject.add("productList", AppUtil.GSON.toJsonTree(productDTOList));
                status = true;
                hibernateSession.close();
            }
        }

        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);
        return AppUtil.GSON.toJson(responseObject);
    }

    public String getAdvancedSearchData(JsonObject requestObject) {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
        StringBuilder hql = new StringBuilder("SELECT s FROM Stock s " +
                "JOIN s.product p " +
                "LEFT JOIN p.model m " +
                "LEFT JOIN m.brand b " +
                "LEFT JOIN p.category q " +
                "LEFT JOIN p.color c " +
                "LEFT JOIN p.size st " +
                "WHERE 1=1 ");

        Map<String, Object> params = new HashMap<>();
        if (requestObject.has("brandName")) {
            hql.append(" AND b.name=:brandName ");
            params.put("brandName", requestObject.get("brandName").getAsString());
        }
        if (requestObject.has("categoryValue")) {
            hql.append(" AND q.value=:categoryValue ");
            params.put("categoryValue", requestObject.get("categoryValue").getAsString());
        }
        if (requestObject.has("colorValue")) {
            hql.append(" AND c.value=:colorValue ");
            params.put("colorValue", requestObject.get("colorValue").getAsString());
        }
        if (requestObject.has("sizeValue")) {
            hql.append(" AND st.value=:sizeValue ");
            params.put("sizeValue", requestObject.get("sizeValue").getAsString());
        }

        if (requestObject.has("priceStart") && requestObject.has("priceEnd")) {
            hql.append(" AND s.price BETWEEN :priceStart AND :priceEnd ");
            params.put("priceStart", requestObject.get("priceStart").getAsDouble());
            params.put("priceEnd", requestObject.get("priceEnd").getAsDouble());
        }

        hql.append(" AND s.status.value=:approvedStatus ");
        params.put("approvedStatus", String.valueOf(Status.Type.APPROVED));

        // sorting
        if (requestObject.has("sortValue")) {
            String sortValue = requestObject.get("sortValue").getAsString();
            switch (sortValue) {
                case "Newest Arrivals":
                    hql.append(" ORDER BY s.createdAt DESC ");
                    break;
                case "Oldest Arrivals":
                    hql.append(" ORDER BY s.createdAt ASC ");
                    break;
                case "Price: Low to High":
                    hql.append(" ORDER BY s.price ASC ");
                    break;
                case "Price: High to Low":
                    hql.append(" ORDER BY s.price DESC ");
                    break;
            }
        }

        Query<Stock> query = hibernateSession.createQuery(hql.toString(), Stock.class);
        params.forEach(query::setParameter);

        if (requestObject.has("firstResult")) {
            int firstResult = requestObject.get("firstResult").getAsInt();
            query.setFirstResult(firstResult);
            query.setMaxResults(AppUtil.MAX_RESULT_VALUE);
        }

        List<ProductDTO> productDTOList = generateProductDTO(query);
        responseObject.add("productList", AppUtil.GSON.toJsonTree(productDTOList));

        String countHql = hql.toString().replace("SELECT s", "SELECT COUNT(s) ");
        Query<Long> countQuery = hibernateSession.createQuery(countHql, Long.class);
        params.forEach(countQuery::setParameter);
        Long productCount = countQuery.getSingleResult();
        responseObject.addProperty("allProductCount", productCount);

        hibernateSession.close();
        status = true;
        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);
        return AppUtil.GSON.toJson(responseObject);
    }

    public String getAllProductData() {
        JsonObject responseObject = new JsonObject();
        boolean status = false;
        String message = "";

        Session hibernateSession = HibernateUtil.getSessionFactory().openSession();
        // load all brands
        List<Brand> brands = hibernateSession.createQuery("FROM Brand b", Brand.class).getResultList();
        List<JsonObject> brandList = ContentService.brands(brands);

        // load all category
        List<Category> categoryList = hibernateSession.createQuery("FROM Category q", Category.class).getResultList();

        // load all colors
        List<Color> colorList = hibernateSession.createQuery("FROM Color c", Color.class).getResultList();

        // load all size
        List<Size> sizeList = hibernateSession.createQuery("FROM Size s", Size.class).getResultList();

        Double minPrice = hibernateSession.createQuery("SELECT MIN(s.price) FROM Stock s", Double.class).uniqueResult();
        Double maxPrice = hibernateSession.createQuery("SELECT MAX(s.price) FROM Stock s", Double.class).uniqueResult();

        // load products
        Status approvedStatus = hibernateSession.createNamedQuery("Status.findByValue", Status.class)
                .setParameter("value", String.valueOf(Status.Type.APPROVED))
                .uniqueResult();
        Query<Stock> stockQuery = hibernateSession.createQuery("FROM Stock s WHERE s.status =:status ORDER BY s.id DESC", Stock.class)
                .setParameter("status", approvedStatus);

        // set all product count
        responseObject.addProperty("allProductCount", stockQuery.getResultList().size());

        // get stock list
        stockQuery.setFirstResult(AppUtil.FIRST_RESULT_VALUE);
        stockQuery.setMaxResults(AppUtil.MAX_RESULT_VALUE); // Getting stocks from 0 to 10

        List<ProductDTO> productDTOList = generateProductDTO(stockQuery);

        hibernateSession.close();

        // attach results to the response object
        responseObject.add("brandList", AppUtil.GSON.toJsonTree(brandList));
        responseObject.add("categoryList", AppUtil.GSON.toJsonTree(categoryList));
        responseObject.add("colorList", AppUtil.GSON.toJsonTree(colorList));
        responseObject.add("sizeList", AppUtil.GSON.toJsonTree(sizeList));
        responseObject.add("productList", AppUtil.GSON.toJsonTree(productDTOList));
        responseObject.addProperty("minPrice",minPrice);
        responseObject.addProperty("maxPrice",maxPrice);
        responseObject.addProperty("maxResult",AppUtil.MAX_RESULT_VALUE);
        status = true;

        responseObject.addProperty("status", status);
        responseObject.addProperty("message", message);
        return AppUtil.GSON.toJson(responseObject);
    }

    private List<ProductDTO> generateProductDTO(Query<Stock> stockQuery) {
        List<Stock> stockList = stockQuery.getResultList(); // return 10 stocks

        List<ProductDTO> productDTOList = new ArrayList<>();
        for (Stock stock : stockList) {
            ProductDTO productDTO = new ProductDTO();
            productDTO.setStockId(stock.getId());
            productDTO.setTitle(stock.getProduct().getTitle());
            productDTO.setCategoryValue(stock.getProduct().getCategory().getValue());
            productDTO.setPrice(stock.getPrice());
            productDTO.setImages(stock.getProduct().getImages());
            productDTOList.add(productDTO);
        }

        return productDTOList;
    }
}
