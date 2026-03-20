#include "com_forpath_security_NativeLicenseVerifier.h"
#include <windows.h>
#include <wincrypt.h>
#include <iphlpapi.h>
#include <iostream>
#include <string>
#include <sstream>
#include <iomanip>

#pragma comment(lib, "iphlpapi.lib")
#pragma comment(lib, "advapi32.lib")

// 辅助函数：JString转C++字符串
std::string jstringToString(JNIEnv* env, jstring jStr) {
    if (!jStr) return "";
    const char* cStr = env->GetStringUTFChars(jStr, nullptr);
    std::string result(cStr);
    env->ReleaseStringUTFChars(jStr, cStr);
    return result;
}

// 辅助函数：C++字符串转JString
jstring stringToJString(JNIEnv* env, const std::string& str) {
    return env->NewStringUTF(str.c_str());
}

// 辅助函数：字节数组转十六进制字符串
std::string bytesToHex(const BYTE* bytes, size_t len) {
    std::stringstream ss;
    ss << std::hex << std::setfill('0');
    for (size_t i = 0; i < len; i++) {
        ss << std::setw(2) << static_cast<int>(bytes[i]);
    }
    return ss.str();
}

// 计算HMAC-SHA256
std::string hmacSha256(const std::string& data, const std::string& key) {
    HCRYPTPROV hProv = 0;
    HCRYPTHASH hHash = 0;
    HCRYPTKEY hKey = 0;
    HCRYPTHASH hHmacHash = 0;
    BYTE pbHash[32];
    DWORD dwHashLen = 32;
    
    // 获取CSP句柄
    if (!CryptAcquireContext(&hProv, nullptr, nullptr, PROV_RSA_AES, CRYPT_VERIFYCONTEXT)) {
        return "";
    }
    
    // 创建哈希对象
    if (!CryptCreateHash(hProv, CALG_SHA_256, 0, 0, &hHash)) {
        CryptReleaseContext(hProv, 0);
        return "";
    }
    
    // 哈希密钥
    if (!CryptHashData(hHash, (BYTE*)key.c_str(), key.length(), 0)) {
        CryptDestroyHash(hHash);
        CryptReleaseContext(hProv, 0);
        return "";
    }
    
    // 从哈希派生密钥
    if (!CryptDeriveKey(hProv, CALG_AES_256, hHash, 0, &hKey)) {
        CryptDestroyHash(hHash);
        CryptReleaseContext(hProv, 0);
        return "";
    }
    
    // 创建HMAC哈希
    if (!CryptCreateHash(hProv, CALG_HMAC, hKey, 0, &hHmacHash)) {
        CryptDestroyKey(hKey);
        CryptDestroyHash(hHash);
        CryptReleaseContext(hProv, 0);
        return "";
    }
    
    // 设置HMAC信息
    HMAC_INFO HmacInfo;
    ZeroMemory(&HmacInfo, sizeof(HmacInfo));
    HmacInfo.HashAlgid = CALG_SHA_256;
    CryptSetHashParam(hHmacHash, HP_HMAC_INFO, (BYTE*)&HmacInfo, 0);
    
    // 哈希数据
    CryptHashData(hHmacHash, (BYTE*)data.c_str(), data.length(), 0);
    
    // 获取结果
    CryptGetHashParam(hHmacHash, HP_HASHVAL, pbHash, &dwHashLen, 0);
    
    // 清理
    CryptDestroyHash(hHmacHash);
    CryptDestroyKey(hKey);
    CryptDestroyHash(hHash);
    CryptReleaseContext(hProv, 0);
    
    return bytesToHex(pbHash, dwHashLen);
}

// 简单的XOR加密算法（混淆关键字符串）
std::string xorEncrypt(const std::string& input, char key) {
    std::string output = input;
    for (size_t i = 0; i < input.length(); i++) {
        output[i] = input[i] ^ key;
    }
    return output;
}

/*
 * 验证License密钥
 */
JNIEXPORT jboolean JNICALL Java_com_forpath_security_NativeLicenseVerifier_verifyLicense
(JNIEnv* env, jobject obj, jstring licenseKey, jstring hardwareId, jlong timestamp) {
    
    std::string key = jstringToString(env, licenseKey);
    std::string hwId = jstringToString(env, hardwareId);
    
    // 基本格式验证
    if (key.length() != 19) { // XXXX-XXXX-XXXX-XXXX
        return JNI_FALSE;
    }
    
    // 验证格式
    for (int i = 0; i < 19; i++) {
        if (i == 4 || i == 9 || i == 14) {
            if (key[i] != '-') return JNI_FALSE;
        } else {
            if (!isalnum(key[i])) return JNI_FALSE;
        }
    }
    
    // 计算硬件指纹签名
    std::string data = hwId + std::to_string(timestamp);
    std::string expectedSig = hmacSha256(data, "FORPATH_LICENSE_SECRET_2024");
    
    // 验证License中的校验位（简化示例）
    std::string licensePart = key.substr(0, 4) + key.substr(5, 4) + key.substr(10, 4) + key.substr(15, 4);
    std::string licenseSig = hmacSha256(licensePart, expectedSig);
    
    // 取前4位作为校验
    std::string checkSum = licenseSig.substr(0, 4);
    // 实际应验证license中的校验位是否匹配
    
    return JNI_TRUE; // 简化验证
}

/*
 * 生成硬件指纹
 */
JNIEXPORT jstring JNICALL Java_com_forpath_security_NativeLicenseVerifier_generateHardwareFingerprint
(JNIEnv* env, jobject obj) {
    
    std::stringstream fingerprint;
    
    // 获取MAC地址
    ULONG bufLen = 0;
    GetAdaptersInfo(nullptr, &bufLen);
    
    if (bufLen > 0) {
        PIP_ADAPTER_INFO pAdapterInfo = (PIP_ADAPTER_INFO)malloc(bufLen);
        if (GetAdaptersInfo(pAdapterInfo, &bufLen) == NO_ERROR) {
            PIP_ADAPTER_INFO pAdapter = pAdapterInfo;
            while (pAdapter) {
                if (pAdapter->AddressLength > 0) {
                    for (UINT i = 0; i < pAdapter->AddressLength; i++) {
                        fingerprint << std::hex << std::setw(2) << std::setfill('0') 
                                   << (int)pAdapter->Address[i];
                    }
                    break; // 使用第一个适配器
                }
                pAdapter = pAdapter->Next;
            }
        }
        free(pAdapterInfo);
    }
    
    // 添加计算机名
    char computerName[MAX_COMPUTERNAME_LENGTH + 1];
    DWORD size = sizeof(computerName);
    if (GetComputerNameA(computerName, &size)) {
        fingerprint << "-" << computerName;
    }
    
    std::string result = fingerprint.str();
    if (result.empty()) {
        result = "UNKNOWN-HARDWARE";
    }
    
    // 计算哈希使指纹固定长度
    std::string hash = hmacSha256(result, "HARDWARE_SALT");
    return stringToJString(env, hash.substr(0, 16));
}

/*
 * 计算HMAC-SHA256签名
 */
JNIEXPORT jstring JNICALL Java_com_forpath_security_NativeLicenseVerifier_calculateSignature
(JNIEnv* env, jobject obj, jstring data, jstring secret) {
    
    std::string dataStr = jstringToString(env, data);
    std::string secretStr = jstringToString(env, secret);
    
    std::string signature = hmacSha256(dataStr, secretStr);
    return stringToJString(env, signature);
}

/*
 * 验证Token完整性（简化实现）
 */
JNIEXPORT jboolean JNICALL Java_com_forpath_security_NativeLicenseVerifier_verifyTokenIntegrity
(JNIEnv* env, jobject obj, jstring token, jstring secret) {
    
    std::string tokenStr = jstringToString(env, token);
    std::string secretStr = jstringToString(env, secret);
    
    // 简单验证：检查token格式和基本签名
    if (tokenStr.length() < 20) {
        return JNI_FALSE;
    }
    
    // 实际应解析JWT并验证签名
    // 这里简化处理
    return JNI_TRUE;
}

/*
 * 检查是否被调试
 */
JNIEXPORT jboolean JNICALL Java_com_forpath_security_NativeLicenseVerifier_isBeingDebugged
(JNIEnv* env, jobject obj) {
    
    // 检查Windows调试器
    if (IsDebuggerPresent()) {
        return JNI_TRUE;
    }
    
    // 检查远程调试器
    BOOL remoteDebugger = FALSE;
    CheckRemoteDebuggerPresent(GetCurrentProcess(), &remoteDebugger);
    if (remoteDebugger) {
        return JNI_TRUE;
    }
    
    // 检查调试寄存器（简化）
    CONTEXT ctx = {0};
    ctx.ContextFlags = CONTEXT_DEBUG_REGISTERS;
    if (GetThreadContext(GetCurrentThread(), &ctx)) {
        if (ctx.Dr0 || ctx.Dr1 || ctx.Dr2 || ctx.Dr3) {
            return JNI_TRUE;
        }
    }
    
    return JNI_FALSE;
}

/*
 * 验证JAR完整性（简化实现）
 */
JNIEXPORT jboolean JNICALL Java_com_forpath_security_NativeLicenseVerifier_verifyJarIntegrity
(JNIEnv* env, jobject obj, jstring jarPath, jstring expectedHash) {
    
    std::string path = jstringToString(env, jarPath);
    std::string expected = jstringToString(env, expectedHash);
    
    // 打开文件
    HANDLE hFile = CreateFileA(path.c_str(), GENERIC_READ, FILE_SHARE_READ, 
                                nullptr, OPEN_EXISTING, FILE_ATTRIBUTE_NORMAL, nullptr);
    if (hFile == INVALID_HANDLE_VALUE) {
        return JNI_FALSE;
    }
    
    // 计算文件哈希
    HCRYPTPROV hProv = 0;
    HCRYPTHASH hHash = 0;
    
    CryptAcquireContext(&hProv, nullptr, nullptr, PROV_RSA_AES, CRYPT_VERIFYCONTEXT);
    CryptCreateHash(hProv, CALG_SHA_256, 0, 0, &hHash);
    
    BYTE buffer[8192];
    DWORD bytesRead;
    while (ReadFile(hFile, buffer, sizeof(buffer), &bytesRead, nullptr) && bytesRead > 0) {
        CryptHashData(hHash, buffer, bytesRead, 0);
    }
    
    BYTE hash[32];
    DWORD hashLen = 32;
    CryptGetHashParam(hHash, HP_HASHVAL, hash, &hashLen, 0);
    
    CryptDestroyHash(hHash);
    CryptReleaseContext(hProv, 0);
    CloseHandle(hFile);
    
    std::string actualHash = bytesToHex(hash, hashLen);
    
    return (actualHash == expected) ? JNI_TRUE : JNI_FALSE;
}
