package com.forpath.agent;

import java.io.*;
import java.lang.instrument.*;
import java.lang.management.ManagementFactory;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;

/**
 * Java Agent - 安全防护代理
 * 
 * 功能：
 * 1. 反调试检测 - 检测JDWP调试器、断点等
 * 2. JAR完整性校验 - 验证JAR文件未被篡改
 * 3. 内存保护 - 防止内存dump
 * 4. 类加载监控 - 监控可疑类加载
 */
public class SecurityAgent {
    
    private static final String AGENT_NAME = "ForpathSecurityAgent";
    private static volatile boolean running = true;
    private static String expectedJarHash = null;
    private static String jarPath = null;
    
    /**
     * Agent入口 - JVM启动时加载
     */
    public static void premain(String args, Instrumentation inst) {
        System.out.println("[" + AGENT_NAME + "] Security Agent loading...");
        
        // 解析参数
        parseArgs(args);
        
        // 1. 立即进行完整性检查
        if (!verifyIntegrity()) {
            System.err.println("[" + AGENT_NAME + "] INTEGRITY CHECK FAILED! Exiting...");
            System.exit(1);
        }
        
        // 2. 注册类转换器
        inst.addTransformer(new SecurityTransformer(), true);
        
        // 3. 启动安全防护线程
        startProtectionThreads();
        
        System.out.println("[" + AGENT_NAME + "] Security Agent loaded successfully");
    }
    
    /**
     * Agent入口 - JVM运行时加载
     */
    public static void agentmain(String args, Instrumentation inst) {
        premain(args, inst);
    }
    
    /**
     * 解析Agent参数
     */
    private static void parseArgs(String args) {
        if (args == null || args.isEmpty()) {
            return;
        }
        
        String[] params = args.split(";");
        for (String param : params) {
            String[] kv = param.split("=");
            if (kv.length == 2) {
                String key = kv[0].trim();
                String value = kv[1].trim();
                
                switch (key) {
                    case "hash":
                        expectedJarHash = value;
                        break;
                    case "jar":
                        jarPath = value;
                        break;
                }
            }
        }
    }
    
    /**
     * 启动防护线程
     */
    private static void startProtectionThreads() {
        // 线程1: 反调试检测
        Thread antiDebugThread = new Thread(() -> {
            while (running) {
                try {
                    if (isDebugged()) {
                        System.err.println("[" + AGENT_NAME + "] DEBUGGER DETECTED!");
                        handleSecurityViolation("Debugger detected");
                    }
                    
                    Thread.sleep(3000); // 每3秒检查一次
                } catch (InterruptedException e) {
                    break;
                }
            }
        });
        antiDebugThread.setName("AntiDebug-Thread");
        antiDebugThread.setDaemon(true);
        antiDebugThread.start();
        
        // 线程2: 完整性定期检查
        if (expectedJarHash != null) {
            Thread integrityThread = new Thread(() -> {
                while (running) {
                    try {
                        Thread.sleep(30000); // 每30秒检查一次
                        
                        if (!verifyIntegrity()) {
                            System.err.println("[" + AGENT_NAME + "] INTEGRITY VIOLATION!");
                            handleSecurityViolation("JAR integrity check failed");
                        }
                    } catch (InterruptedException e) {
                        break;
                    }
                }
            });
            integrityThread.setName("Integrity-Thread");
            integrityThread.setDaemon(true);
            integrityThread.start();
        }
        
        // 线程3: 内存使用监控（防止内存dump）
        Thread memoryThread = new Thread(() -> {
            long baselineMemory = Runtime.getRuntime().totalMemory();
            
            while (running) {
                try {
                    Thread.sleep(10000); // 每10秒检查一次
                    
                    long currentMemory = Runtime.getRuntime().totalMemory();
                    // 如果内存突然大幅增加，可能是dump操作
                    if (currentMemory > baselineMemory * 3) {
                        System.err.println("[" + AGENT_NAME + "] Suspicious memory usage detected!");
                        // 不立即退出，只是记录
                    }
                } catch (InterruptedException e) {
                    break;
                }
            }
        });
        memoryThread.setName("Memory-Monitor");
        memoryThread.setDaemon(true);
        memoryThread.start();
        
        // 注册关闭钩子
        Runtime.getRuntime().addShutdownHook(new Thread(() -> {
            running = false;
        }));
    }
    
    /**
     * 检测是否被调试
     */
    private static boolean isDebugged() {
        // 检查1: 系统属性
        String debugMode = System.getProperty("java.vm.info");
        if (debugMode != null && debugMode.toLowerCase().contains("debug")) {
            return true;
        }
        
        // 检查2: JDWP参数
        String inputArgs = ManagementFactory.getRuntimeMXBean().getInputArguments().toString();
        if (inputArgs.contains("-agentlib:jdwp") || inputArgs.contains("-Xrunjdwp")) {
            return true;
        }
        
        // 检查3: Java编译器选项
        if (inputArgs.contains("-Xdebug") || inputArgs.contains("-Xnoagent")) {
            return true;
        }
        
        // 检查4: JNI本地调试检测（如果Native库可用）
        try {
            // 尝试调用Native方法
            return checkNativeDebug();
        } catch (Throwable e) {
            // Native库不可用，跳过
        }
        
        return false;
    }
    
    /**
     * Native层调试检测
     */
    private static native boolean checkNativeDebug();
    
    /**
     * 验证JAR完整性
     */
    private static boolean verifyIntegrity() {
        if (expectedJarHash == null || jarPath == null) {
            return true; // 未配置，跳过检查
        }
        
        try {
            String actualHash = calculateFileHash(jarPath);
            return expectedJarHash.equalsIgnoreCase(actualHash);
        } catch (Exception e) {
            System.err.println("[" + AGENT_NAME + "] Error verifying integrity: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * 计算文件SHA-256哈希
     */
    private static String calculateFileHash(String filePath) throws Exception {
        MessageDigest sha256 = MessageDigest.getInstance("SHA-256");
        
        try (FileInputStream fis = new FileInputStream(filePath);
             BufferedInputStream bis = new BufferedInputStream(fis)) {
            
            byte[] buffer = new byte[8192];
            int read;
            while ((read = bis.read(buffer)) != -1) {
                sha256.update(buffer, 0, read);
            }
        }
        
        byte[] hash = sha256.digest();
        StringBuilder sb = new StringBuilder();
        for (byte b : hash) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
    
    /**
     * 处理安全违规
     */
    private static void handleSecurityViolation(String reason) {
        // 记录违规（在生产环境可以发送到服务器）
        System.err.println("[" + AGENT_NAME + "] Security Violation: " + reason);
        
        // 延迟退出（让日志有时间输出）
        new Thread(() -> {
            try {
                Thread.sleep(1000);
                System.exit(1);
            } catch (InterruptedException e) {
                System.exit(1);
            }
        }).start();
    }
}
