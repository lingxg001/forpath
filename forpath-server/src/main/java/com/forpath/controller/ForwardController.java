package com.forpath.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

/**
 * 前端路由转发控制器
 * 处理Vue Router的history模式路由
 */
@Controller
public class ForwardController {

    /**
     * 处理所有前端路由，返回index.html
     * 排除API路径和静态资源路径
     */
    @RequestMapping(value = {
        "/",
        "/login",
        "/dashboard",
        "/personnel/**",
        "/equipment/**",
        "/quality/**",
        "/reports/**",
        "/system/**",
        "/sample/**",
        "/color-vision/**",
        "/corrective/**",
        "/audit/**",
        "/documents/**",
        "/external-quality/**",
        "/indoor-quality/**",
        "/maintenance/**",
        "/material/**",
        "/training/**",
        "/lab-director-management/**",
        "/legal-entity-management/**",
        "/permission-management/**",
        "/quality-responsibility-management/**",
        "/ai-assist/**"
    })
    public String forward() {
        return "forward:/index.html";
    }
}
