package com.forpath.interceptor;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.forpath.annotation.RequireLicense;
import com.forpath.dto.LicenseCheckResult;
import com.forpath.dto.Result;
import com.forpath.service.LicenseService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.lang.reflect.Method;

/**
 * 授权检查拦截器
 * 拦截带有 @RequireLicense 注解的请求
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class LicenseCheckInterceptor implements HandlerInterceptor {
    
    private final LicenseService licenseService;
    private final ObjectMapper objectMapper;
    
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 只处理方法请求
        if (!(handler instanceof HandlerMethod)) {
            return true;
        }
        
        HandlerMethod handlerMethod = (HandlerMethod) handler;
        Method method = handlerMethod.getMethod();
        
        // 检查类和方法上的注解
        RequireLicense requireLicense = method.getAnnotation(RequireLicense.class);
        if (requireLicense == null) {
            requireLicense = method.getDeclaringClass().getAnnotation(RequireLicense.class);
        }
        
        // 如果没有注解，直接放行
        if (requireLicense == null) {
            return true;
        }
        
        // 检查授权
        LicenseCheckResult checkResult = licenseService.checkLicense();
        
        if (!checkResult.isValid()) {
            log.warn("授权检查失败: {}", checkResult.getMessage());
            writeErrorResponse(response, 403, checkResult.getMessage());
            return false;
        }
        
        // 检查是否即将过期
        if (checkResult.isWarning() && !requireLicense.allowExpiring()) {
            log.warn("授权即将过期，但接口不允许访问: {}", checkResult.getMessage());
            writeErrorResponse(response, 403, "授权即将过期，请及时续期");
            return false;
        }
        
        // 将授权信息存入请求属性，供后续使用
        request.setAttribute("licenseCheckResult", checkResult);
        
        return true;
    }
    
    private void writeErrorResponse(HttpServletResponse response, int status, String message) throws Exception {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        Result<?> result = Result.error(status, message);
        response.getWriter().write(objectMapper.writeValueAsString(result));
    }
}
