package com.forpath;

import com.forpath.security.EncryptedClassLoader;

import java.io.File;
import java.net.URL;
import java.net.URLClassLoader;
import java.util.ArrayList;
import java.util.List;

/**
 * 安全启动器
 * 使用加密ClassLoader加载核心类
 * 
 * 使用方法:
 * 1. 先运行 ClassEncryptor 加密核心类
 * 2. 设置环境变量 FORPATH_CLASSLOADER_KEY=你的密钥
 * 3. 运行此类启动应用
 */
public class SecureLauncher {
    
    private static final String DEFAULT_KEY_ENV = "FORPATH_CLASSLOADER_KEY";
    
    public static void main(String[] args) throws Exception {
        // 获取解密密钥
        String masterKey = System.getenv(DEFAULT_KEY_ENV);
        if (masterKey == null || masterKey.isEmpty()) {
            masterKey = System.getProperty("classloader.key");
        }
        
        if (masterKey == null || masterKey.isEmpty()) {
            System.err.println("==============================================");
            System.err.println("错误: 未设置ClassLoader解密密钥");
            System.err.println("==============================================");
            System.err.println();
            System.err.println("请设置环境变量: FORPATH_CLASSLOADER_KEY");
            System.err.println("或系统属性: -Dclassloader.key=<密钥>");
            System.err.println();
            System.err.println("示例:");
            System.err.println("  set FORPATH_CLASSLOADER_KEY=my-secret-key");
            System.err.println("  java com.forpath.SecureLauncher");
            System.exit(1);
        }
        
        // 派生AES密钥
        byte[] aesKey = EncryptedClassLoader.deriveKey(masterKey);
        
        // 获取类路径
        URL[] urls = getClassPathUrls();
        
        // 创建加密ClassLoader
        String[] encryptedPackages = new String[] {
            "com.forpath.security",
            "com.forpath.service.impl",
            "com.forpath.utils",
            "com.forpath.config"
        };
        
        EncryptedClassLoader secureLoader = new EncryptedClassLoader(
            urls,
            aesKey, 
            encryptedPackages, 
            SecureLauncher.class.getClassLoader().getParent()
        );
        
        // 设置当前线程的ClassLoader
        Thread.currentThread().setContextClassLoader(secureLoader);
        
        // 通过反射启动Spring Boot
        Class<?> appClass = secureLoader.loadClass("com.forpath.ForpathApplication");
        Object[] mainArgs = new Object[] { args };
        appClass.getMethod("main", String[].class).invoke(null, mainArgs);
    }
    
    /**
     * 获取类路径URL
     */
    private static URL[] getClassPathUrls() throws Exception {
        String classPath = System.getProperty("java.class.path");
        String[] paths = classPath.split(File.pathSeparator);
        
        List<URL> urls = new ArrayList<>();
        for (String path : paths) {
            if (!path.isEmpty()) {
                File file = new File(path);
                urls.add(file.toURI().toURL());
            }
        }
        
        return urls.toArray(new URL[0]);
    }
}
