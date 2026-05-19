package com.forpath.config;

import org.jasypt.encryption.StringEncryptor;
import org.jasypt.encryption.pbe.PooledPBEStringEncryptor;
import org.jasypt.encryption.pbe.config.SimpleStringPBEConfig;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Jasypt 配置加密
 * 用于加密配置文件中的敏感信息（如数据库密码、JWT密钥等）
 */
@Configuration
public class JasyptConfig {

    @Value("${jasypt.encryptor.password:}")
    private String encryptorPassword;

    @Bean("jasyptStringEncryptor")
    public StringEncryptor stringEncryptor() {
        PooledPBEStringEncryptor encryptor = new PooledPBEStringEncryptor();
        SimpleStringPBEConfig config = new SimpleStringPBEConfig();
        
        // 使用环境变量或系统属性作为加密密钥
        // 生产环境必须通过 -Djasypt.encryptor.password=xxx 传入
        String password = encryptorPassword;
        if (password == null || password.isEmpty()) {
            password = System.getProperty("jasypt.encryptor.password");
        }
        if (password == null || password.isEmpty()) {
            throw new IllegalStateException(
                "Jasypt encryptor password must be set. " +
                "Use environment variable JASYPT_ENCRYPTOR_PASSWORD or system property jasypt.encryptor.password"
            );
        }
        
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
}
