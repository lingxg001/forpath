package com.forpath.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.File;

/**
 * Web配置类 - 配置静态资源路径
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${frontend.path:./frontend/dist}")
    private String frontendPath;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 前端静态资源路径
        String absolutePath = new File(frontendPath).getAbsolutePath();
        
        // 添加前端资源处理器
        registry.addResourceHandler("/**")
                .addResourceLocations("file:" + absolutePath + "/")
                .setCachePeriod(3600);
        
        // 静态资源目录
        registry.addResourceHandler("/assets/**")
                .addResourceLocations("file:" + absolutePath + "/assets/")
                .setCachePeriod(3600);
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // 根路径映射到index.html
        registry.addViewController("/").setViewName("forward:/index.html");
    }
}
