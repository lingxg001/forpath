package com.forpath.annotation;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 授权检查注解
 * 标注需要检查系统授权的方法
 */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
public @interface RequireLicense {
    
    /**
     * 是否允许即将过期的授权访问
     */
    boolean allowExpiring() default true;
    
    /**
     * 错误消息
     */
    String message() default "系统授权无效或已过期";
}
