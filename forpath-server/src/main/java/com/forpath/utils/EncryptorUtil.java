package com.forpath.utils;

import org.jasypt.encryption.StringEncryptor;
import org.jasypt.encryption.pbe.PooledPBEStringEncryptor;
import org.jasypt.encryption.pbe.config.SimpleStringPBEConfig;

/**
 * Jasypt 加密工具类
 * 用于加密/解密配置中的敏感信息
 */
public class EncryptorUtil {

    /**
     * 创建加密器
     */
    public static StringEncryptor createEncryptor(String password) {
        PooledPBEStringEncryptor encryptor = new PooledPBEStringEncryptor();
        SimpleStringPBEConfig config = new SimpleStringPBEConfig();
        
        config.setPassword(password);
        config.setAlgorithm("PBEWITHHMACSHA512ANDAES_256");
        config.setKeyObtentionIterations("1000");
        config.setPoolSize("1");
        config.setProviderName("SunJCE");
        config.setSaltGeneratorClassName("org.jasypt.salt.RandomSaltGenerator");
        config.setIvGeneratorClassName("org.jasypt.iv.RandomIvGenerator");
        config.setStringOutputType("base64");
        
        encryptor.setConfig(config);
        return encryptor;
    }

    /**
     * 加密字符串
     */
    public static String encrypt(String text, String password) {
        StringEncryptor encryptor = createEncryptor(password);
        return "ENC(" + encryptor.encrypt(text) + ")";
    }

    /**
     * 解密字符串
     */
    public static String decrypt(String encryptedText, String password) {
        StringEncryptor encryptor = createEncryptor(password);
        String text = encryptedText;
        if (text.startsWith("ENC(") && text.endsWith(")")) {
            text = text.substring(4, text.length() - 1);
        }
        return encryptor.decrypt(text);
    }

    /**
     * 主方法：用于命令行加密
     * 用法: java -cp ... EncryptorUtil <password> <text>
     */
    public static void main(String[] args) {
        if (args.length < 2) {
            System.out.println("用法: java EncryptorUtil <加密密钥> <要加密的文本>");
            System.out.println("示例: java EncryptorUtil mySecretKey admin123");
            return;
        }

        String password = args[0];
        String text = args[1];

        String encrypted = encrypt(text, password);
        System.out.println("原始文本: " + text);
        System.out.println("加密结果: " + encrypted);
        
        // 验证解密
        String decrypted = decrypt(encrypted, password);
        System.out.println("解密验证: " + decrypted);
    }
}
