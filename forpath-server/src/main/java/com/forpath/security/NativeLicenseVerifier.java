package com.forpath.security;

/**
 * 原生License验证器
 * 核心算法通过JNI调用本地代码实现，防止Java层被反编译后绕过验证
 */
public class NativeLicenseVerifier {
    
    // 加载本地库
    static {
        try {
            System.loadLibrary("forpath-native");
        } catch (UnsatisfiedLinkError e) {
            // 开发环境回退到Java实现
            System.err.println("Native library not found, using Java fallback: " + e.getMessage());
        }
    }
    
    /**
     * 验证License密钥（Native实现）
     * @param licenseKey 用户输入的License密钥
     * @param hardwareId 硬件标识
     * @param timestamp 时间戳
     * @return 验证结果
     */
    public native boolean verifyLicense(String licenseKey, String hardwareId, long timestamp);
    
    /**
     * 生成硬件指纹（Native实现）
     * @return 硬件指纹字符串
     */
    public native String generateHardwareFingerprint();
    
    /**
     * 计算签名（Native实现）
     * @param data 待签名数据
     * @param secret 密钥
     * @return HMAC-SHA256签名
     */
    public native String calculateSignature(String data, String secret);
    
    /**
     * 验证Token完整性（Native实现）
     * @param token JWT Token
     * @param secret 密钥
     * @return 是否有效
     */
    public native boolean verifyTokenIntegrity(String token, String secret);
    
    /**
     * 检查是否被调试（Native实现）
     * 检测JDWP调试器、模拟器等
     * @return 是否被调试
     */
    public native boolean isBeingDebugged();
    
    /**
     * 检查JAR完整性（Native实现）
     * 验证JAR文件是否被篡改
     * @param jarPath JAR文件路径
     * @param expectedHash 预期哈希值
     * @return 是否完整
     */
    public native boolean verifyJarIntegrity(String jarPath, String expectedHash);
    
    // ========== Java层回退实现 ==========
    
    /**
     * Java层回退实现 - License验证
     */
    private boolean verifyLicenseJava(String licenseKey, String hardwareId, long timestamp) {
        // 简化版验证逻辑（实际应更复杂）
        if (licenseKey == null || licenseKey.length() < 20) {
            return false;
        }
        // 校验格式: XXXX-XXXX-XXXX-XXXX
        return licenseKey.matches("[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}");
    }
    
    /**
     * Java层回退实现 - 硬件指纹
     */
    private String generateHardwareFingerprintJava() {
        try {
            java.net.NetworkInterface ni = java.net.NetworkInterface.getByIndex(0);
            byte[] mac = ni.getHardwareAddress();
            if (mac != null) {
                StringBuilder sb = new StringBuilder();
                for (byte b : mac) {
                    sb.append(String.format("%02X", b));
                }
                return sb.toString();
            }
        } catch (Exception e) {
            // 忽略
        }
        return "UNKNOWN-HARDWARE";
    }
    
    /**
     * Java层回退实现 - 计算签名
     */
    private String calculateSignatureJava(String data, String secret) {
        try {
            javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
            mac.init(new javax.crypto.spec.SecretKeySpec(secret.getBytes(), "HmacSHA256"));
            byte[] signature = mac.doFinal(data.getBytes());
            return bytesToHex(signature);
        } catch (Exception e) {
            return "";
        }
    }
    
    private String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
    
    // 包装方法，优先调用Native，失败时回退到Java
    
    public boolean verifyLicenseSafe(String licenseKey, String hardwareId, long timestamp) {
        try {
            return verifyLicense(licenseKey, hardwareId, timestamp);
        } catch (UnsatisfiedLinkError e) {
            return verifyLicenseJava(licenseKey, hardwareId, timestamp);
        }
    }
    
    public String generateHardwareFingerprintSafe() {
        try {
            return generateHardwareFingerprint();
        } catch (UnsatisfiedLinkError e) {
            return generateHardwareFingerprintJava();
        }
    }
    
    public String calculateSignatureSafe(String data, String secret) {
        try {
            return calculateSignature(data, secret);
        } catch (UnsatisfiedLinkError e) {
            return calculateSignatureJava(data, secret);
        }
    }
}
