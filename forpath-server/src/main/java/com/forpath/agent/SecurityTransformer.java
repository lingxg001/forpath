package com.forpath.agent;

import org.objectweb.asm.*;
import java.lang.instrument.ClassFileTransformer;
import java.security.ProtectionDomain;

/**
 * 安全类转换器
 * 在类加载时进行字节码转换和保护
 */
public class SecurityTransformer implements ClassFileTransformer {
    
    @Override
    public byte[] transform(ClassLoader loader, String className,
            Class<?> classBeingRedefined, ProtectionDomain protectionDomain,
            byte[] classfileBuffer) {
        
        // 跳过JDK类
        if (className == null || className.startsWith("java/") || 
            className.startsWith("javax/") || className.startsWith("sun/")) {
            return null;
        }
        
        try {
            // 只对核心业务类进行转换
            if (isProtectedClass(className)) {
                return transformClass(className, classfileBuffer);
            }
        } catch (Exception e) {
            // 转换失败，返回原始字节码
            System.err.println("[SecurityTransformer] Failed to transform " + className + ": " + e.getMessage());
        }
        
        return null;
    }
    
    /**
     * 判断是否是受保护的类
     */
    private boolean isProtectedClass(String className) {
        return className.startsWith("com/forpath/security/") ||
               className.startsWith("com/forpath/service/impl/") ||
               className.startsWith("com/forpath/utils/") ||
               className.contains("License") ||
               className.contains("Auth");
    }
    
    /**
     * 转换类字节码
     */
    private byte[] transformClass(String className, byte[] classBytes) {
        ClassReader reader = new ClassReader(classBytes);
        ClassWriter writer = new ClassWriter(ClassWriter.COMPUTE_FRAMES | ClassWriter.COMPUTE_MAXS);
        
        // 添加安全保护Visitor
        SecurityClassVisitor visitor = new SecurityClassVisitor(writer, className);
        reader.accept(visitor, ClassReader.EXPAND_FRAMES);
        
        return writer.toByteArray();
    }
    
    /**
     * ASM Visitor，添加反调试检查
     */
    private static class SecurityClassVisitor extends ClassVisitor {
        
        private final String className;
        
        public SecurityClassVisitor(ClassVisitor cv, String className) {
            super(Opcodes.ASM9, cv);
            this.className = className;
        }
        
        @Override
        public MethodVisitor visitMethod(int access, String name, String descriptor,
                String signature, String[] exceptions) {
            
            MethodVisitor mv = super.visitMethod(access, name, descriptor, signature, exceptions);
            
            // 只对关键方法添加检查
            if (isCriticalMethod(name)) {
                return new SecurityMethodVisitor(mv, className, name);
            }
            
            return mv;
        }
        
        private boolean isCriticalMethod(String methodName) {
            return methodName.equals("verifyLicense") ||
                   methodName.equals("checkLicense") ||
                   methodName.equals("verifyToken") ||
                   methodName.equals("generateSignature");
        }
    }
    
    /**
     * Method Visitor，在关键方法入口添加反调试检查
     */
    private static class SecurityMethodVisitor extends MethodVisitor {
        
        private final String className;
        private final String methodName;
        
        public SecurityMethodVisitor(MethodVisitor mv, String className, String methodName) {
            super(Opcodes.ASM9, mv);
            this.className = className;
            this.methodName = methodName;
        }
        
        @Override
        public void visitCode() {
            super.visitCode();
            
            // 在方法入口处添加检查代码
            // 实际实现：调用SecurityAgent.isDebugged()
            // 这里简化处理，只是预留位置
            
            // 示例：如果检测到调试器，抛出异常
            /*
            Label continueLabel = new Label();
            
            // 调用检测方法
            mv.visitMethodInsn(Opcodes.INVOKESTATIC, 
                "com/forpath/agent/SecurityAgent", 
                "isDebugged", 
                "()Z", 
                false);
            
            // 如果未检测到，继续执行
            mv.visitJumpInsn(Opcodes.IFEQ, continueLabel);
            
            // 抛出SecurityException
            mv.visitTypeInsn(Opcodes.NEW, "java/lang/SecurityException");
            mv.visitInsn(Opcodes.DUP);
            mv.visitLdcInsn("Debug detected");
            mv.visitMethodInsn(Opcodes.INVOKESPECIAL, 
                "java/lang/SecurityException", 
                "<init>", 
                "(Ljava/lang/String;)V", 
                false);
            mv.visitInsn(Opcodes.ATHROW);
            
            mv.visitLabel(continueLabel);
            */
        }
    }
}
