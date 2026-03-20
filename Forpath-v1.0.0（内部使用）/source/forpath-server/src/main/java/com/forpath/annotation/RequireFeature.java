package com.forpath.annotation;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 功能权限注解
 * 标注需要特定功能权限才能访问的方法
 */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
public @interface RequireFeature {
    
    /**
     * 功能编码
     */
    String value();
    
    /**
     * 错误消息
     */
    String message() default "无权访问该功能";
}
