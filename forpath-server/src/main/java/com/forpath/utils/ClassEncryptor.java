package com.forpath.utils;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;
import java.io.*;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;

/**
 * Class文件加密工具
 * 用于在打包前加密核心class文件
 * 
 * 使用方法:
 * java -cp forpath-server.jar com.forpath.utils.ClassEncryptor \
 *      <加密密钥> <classes目录> <包名前缀1> [包名前缀2] ...
 * 
 * 示例:
 * java -cp forpath-server.jar com.forpath.utils.ClassEncryptor \
 *      "my-secret-key" "target/classes" "com.forpath.security" "com.forpath.service.impl"
 */
public class ClassEncryptor {
    
    public static void main(String[] args) {
        if (args.length < 3) {
            printUsage();
            return;
        }
        
        String masterKey = args[0];
        String classesDir = args[1];
        String[] packages = Arrays.copyOfRange(args, 2, args.length);
        
        try {
            // 派生AES密钥
            byte[] aesKey = deriveKey(masterKey);
            System.out.println("AES Key (Base64): " + Base64.getEncoder().encodeToString(aesKey));
            
            // 加密指定包下的所有class文件
            File baseDir = new File(classesDir);
            if (!baseDir.exists()) {
                System.err.println("Error: Classes directory not found: " + classesDir);
                return;
            }
            
            int encryptedCount = 0;
            for (String pkg : packages) {
                String pkgPath = pkg.replace('.', File.separatorChar);
                File pkgDir = new File(baseDir, pkgPath);
                
                if (pkgDir.exists() && pkgDir.isDirectory()) {
                    encryptedCount += encryptPackage(pkgDir, aesKey);
                } else {
                    System.out.println("Warning: Package directory not found: " + pkgDir);
                }
            }
            
            System.out.println("\n======================================");
            System.out.println("加密完成！");
            System.out.println("加密文件数: " + encryptedCount);
            System.out.println("======================================");
            
        } catch (Exception e) {
            System.err.println("Error during encryption: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    /**
     * 加密整个包目录
     */
    private static int encryptPackage(File pkgDir, byte[] aesKey) throws Exception {
        int count = 0;
        File[] files = pkgDir.listFiles();
        
        if (files == null) return 0;
        
        for (File file : files) {
            if (file.isDirectory()) {
                // 递归处理子目录
                count += encryptPackage(file, aesKey);
            } else if (file.getName().endsWith(".class")) {
                // 加密class文件
                encryptClassFile(file, aesKey);
                count++;
            }
        }
        
        return count;
    }
    
    /**
     * 加密单个class文件
     */
    private static void encryptClassFile(File classFile, byte[] aesKey) throws Exception {
        // 读取原始class文件
        byte[] classBytes = Files.readAllBytes(classFile.toPath());
        
        // AES加密
        SecretKeySpec keySpec = new SecretKeySpec(aesKey, "AES");
        Cipher cipher = Cipher.getInstance("AES/ECB/PKCS5Padding");
        cipher.init(Cipher.ENCRYPT_MODE, keySpec);
        byte[] encrypted = cipher.doFinal(classBytes);
        
        // 保存为.class.enc
        File encFile = new File(classFile.getParent(), classFile.getName() + ".enc");
        Files.write(encFile.toPath(), encrypted);
        
        // 删除原始class文件（可选：保留备份）
        // 重命名为.bak保留备份
        File bakFile = new File(classFile.getParent(), classFile.getName() + ".bak");
        classFile.renameTo(bakFile);
        
        System.out.println("Encrypted: " + classFile.getPath() + " -> " + encFile.getName());
    }
    
    /**
     * 从主密钥派生AES密钥
     */
    private static byte[] deriveKey(String masterKey) throws Exception {
        MessageDigest sha256 = MessageDigest.getInstance("SHA-256");
        byte[] hash = sha256.digest(masterKey.getBytes("UTF-8"));
        return Arrays.copyOf(hash, 32); // AES-256
    }
    
    /**
     * 解密class文件（用于验证）
     */
    public static void decryptClassFile(File encFile, byte[] aesKey, File outputFile) throws Exception {
        byte[] encrypted = Files.readAllBytes(encFile.toPath());
        
        SecretKeySpec keySpec = new SecretKeySpec(aesKey, "AES");
        Cipher cipher = Cipher.getInstance("AES/ECB/PKCS5Padding");
        cipher.init(Cipher.DECRYPT_MODE, keySpec);
        byte[] decrypted = cipher.doFinal(encrypted);
        
        Files.write(outputFile.toPath(), decrypted);
    }
    
    private static void printUsage() {
        System.out.println("======================================");
        System.out.println("Class文件加密工具");
        System.out.println("======================================");
        System.out.println();
        System.out.println("用法:");
        System.out.println("  java com.forpath.utils.ClassEncryptor <密钥> <classes目录> <包名...>");
        System.out.println();
        System.out.println("示例:");
        System.out.println("  java com.forpath.utils.ClassEncryptor \\");
        System.out.println("      \"my-secret-key\" \\");
        System.out.println("      \"target/classes\" \\");
        System.out.println("      \"com.forpath.security\" \\");
        System.out.println("      \"com.forpath.service.impl\"");
        System.out.println();
        System.out.println("说明:");
        System.out.println("  - 密钥将被SHA-256哈希后作为AES-256密钥");
        System.out.println("  - 加密后的文件扩展名为 .class.enc");
        System.out.println("  - 原始文件将被重命名为 .class.bak");
        System.out.println();
    }
}
