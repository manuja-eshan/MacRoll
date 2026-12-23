package lk.jiat.macroll.config;

import org.glassfish.jersey.server.ResourceConfig;

public class AppConfig extends ResourceConfig {
    public AppConfig(){
        packages("lk.jiat.macroll.controller");
        packages("lk.jiat.macroll.middleware");
        register(org.glassfish.jersey.media.multipart.MultiPartFeature.class);
    }
}
