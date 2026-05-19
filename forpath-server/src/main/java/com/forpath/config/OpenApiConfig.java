package com.forpath.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI forpathOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Forpath 病理科质量管理系统 API")
                        .description("符合 CNAS-CL02:2023 标准（等同采用 ISO 15189:2022）")
                        .version("3.0.0")
                        .contact(new Contact()
                                .name("Forpath Support")
                                .email("support@forpath.com")));
    }
}
