package com.forpath.utils;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.forpath.dto.Result;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;

/**
 * HTTP 响应工具类
 */
public class ResponseUtil {

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    private ResponseUtil() {
        // 工具类禁止实例化
    }

    /**
     * 向响应中写入错误信息
     */
    public static void writeError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        Result<?> result = Result.error(status, message);
        response.getWriter().write(OBJECT_MAPPER.writeValueAsString(result));
    }
}
