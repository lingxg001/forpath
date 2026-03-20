package com.forpath.security;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;
import java.io.*;
import java.net.URL;
import java.net.URLClassLoader;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;

/**
 * 加密ClassLoader
 * 加载加密的class文件，在内存中解密后加载
 * 
 * 保护原理：
 * 1. 核心class文件在打包前被AES加密（.class.enc）
 * 2. 启动时通过此类解密加载
 * 3. 解密后的字节码只在内存中存在，不落地
 * 4. 反编译JAR看到的是加密后的字节码，无法直接分析
 */
public class EncryptedClassLoader extends URLClassLoader {
    
    private final byte[] aesKey;
    private final String[] encryptedPackages;
    
    /**
     * 创建加密ClassLoader
     * 
     * @param urls URL路径
     * @param aesKey 16/24/32字节的AES密钥
     * @param encryptedPackages 需要解密的包路径前缀列表
     * @param parent 父类加载器
     */
    public EncryptedClassLoader(URL[] urls, byte[] aesKey, String[] encryptedPackages, ClassLoader parent) {
        super(urls, parent);
        this.aesKey = aesKey;
        this.encryptedPackages = encryptedPackages != null ? encryptedPackages : new String[] {
            "com.forpath.security",
            "com.forpath.service.impl",
            "com.forpath.utils"
        };
    }
    
    /**
     * 从主密钥派生AES密钥（使用SHA-256哈希）
     */
    public static byte[] deriveKey(String masterKey) throws Exception {
        MessageDigest sha256 = MessageDigest.getInstance("SHA-256");
        byte[] hash = sha256.digest(masterKey.getBytes("UTF-8"));
        // 取前32字节作为AES-256密钥
        return Arrays.copyOf(hash, 32);
    }
    
    @Override
    protected Class<?> findClass(String name) throws ClassNotFoundException {
        // 检查是否是需要解密的类
        boolean needsDecryption = false;
        for (String pkg : encryptedPackages) {
            if (name.startsWith(pkg)) {
                needsDecryption = true;
                break;
            }
        }
        
        if (needsDecryption) {
            // 尝试加载加密的类文件
            String encPath = name.replace('.', '/').concat(".class.enc");
            InputStream is = getResourceAsStream(encPath);
            
            if (is != null) {
                try {
                    byte[] encrypted = readAllBytes(is);
                    byte[] decrypted = decrypt(encrypted);
                    
                    // 解密成功后定义类
                    Class<?> clazz = defineClass(name, decrypted, 0, decrypted.length);
                    
                    // 清除内存中的解密数据（帮助GC）
                    Arrays.fill(decrypted, (byte) 0);
                    
                    return clazz;
                } catch (Exception e) {
                    // 解密失败，可能是密钥错误或文件损坏
                    throw new ClassNotFoundException(
                        "Failed to decrypt class: " + name + ". " +
                        "Possible causes: wrong decryption key or corrupted file", e);
                }
            }
        }
        
        // 非加密类或加密文件不存在，使用默认方式加载
        return super.findClass(name);
    }
    
    /**
     * AES解密
     */
    private byte[] decrypt(byte[] encrypted) throws Exception {
        SecretKeySpec keySpec = new SecretKeySpec(aesKey, "AES");
        Cipher cipher = Cipher.getInstance("AES/ECB/PKCS5Padding");
        cipher.init(Cipher.DECRYPT_MODE, keySpec);
        return cipher.doFinal(encrypted);
    }
    
    /**
     * 读取输入流所有字节
     */
    private byte[] readAllBytes(InputStream is) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int read;
        while ((read = is.read(buffer)) != -1) {
            baos.write(buffer, 0, read);
        }
        return baos.toByteArray();
    }
}
