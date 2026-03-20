package com.forpath;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ImportRuntimeHints;
import com.forpath.config.NativeRuntimeHints;

@SpringBootApplication
@ImportRuntimeHints(NativeRuntimeHints.class)
public class ForpathApplication {
    public static void main(String[] args) {
        SpringApplication.run(ForpathApplication.class, args);
    }
}
