
    const DB_NAME = "CryptoDB";
    const STORE_NAME = "keys";

    const openDB = (): Promise<IDBDatabase> => {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, 1);
            request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    };


    const _base64ToBuffer = (str: string) => Uint8Array.from(atob(str), c => c.charCodeAt(0));
    const _bufferToBase64 = (buf: ArrayBuffer | Uint8Array): string => {
        const uint8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
        
        const CHUNK_SIZE = 0x8000;
        let binary = '';
        for (let i = 0; i < uint8.length; i += CHUNK_SIZE) {
            binary += String.fromCharCode.apply(
                null, 
                uint8.subarray(i, i + CHUNK_SIZE) as unknown as number[]
            );
        }
        return window.btoa(binary);
    };

    export const DCrypto = {

        bufferToBase64: _bufferToBase64,
        base64ToBuffer: _base64ToBuffer,

        //============Encryption/Decryption===============//

        async encrypt(text: string, key: CryptoKey, existingIv?: Uint8Array) {
            const encoder = new TextEncoder();
            const iv = existingIv || window.crypto.getRandomValues(new Uint8Array(12));
            const encrypted = await window.crypto.subtle.encrypt(
                { name: "AES-GCM", iv: (iv as unknown) as BufferSource  },
                key,
                encoder.encode(text)
            );

            return {
                content: _bufferToBase64(encrypted),
                iv: _bufferToBase64(iv)
            };
        },

        async encryptPacked(text: string, key: CryptoKey) {
            const { content, iv } = await this.encrypt(text, key);
            return {
                content: `v1:${iv}:${content}`,
                iv
            };
        },

        async decrypt(encryptedBase64: string, ivBase64: string, key: CryptoKey): Promise<string> {
            const decoder = new TextDecoder();
            let effectiveIv = ivBase64;
            let effectiveCipher = encryptedBase64;

            if (encryptedBase64.startsWith("v1:")) {
                const parts = encryptedBase64.split(":");
                if (parts.length !== 3 || !parts[1] || !parts[2]) {
                    throw new Error("Invalid packed ciphertext format");
                }
                effectiveIv = parts[1];
                effectiveCipher = parts[2];
            }

            const decrypted = await window.crypto.subtle.decrypt(
                { name: "AES-GCM", iv: _base64ToBuffer(effectiveIv) },
                key,
                _base64ToBuffer(effectiveCipher)
            );

            return decoder.decode(decrypted);
        },

        //============RSA Encryption===============//

        async encryptWithRSA(publicKey: CryptoKey, data: ArrayBuffer | Uint8Array): Promise<string> {
            const encrypted = await window.crypto.subtle.encrypt(
                { name: "RSA-OAEP" },
                publicKey,
                data as BufferSource 
            );
            return this.bufferToBase64(encrypted);
        },

        async decryptWithRSA(privateKey: CryptoKey, encryptedBase64: string): Promise<ArrayBuffer> {
            return await window.crypto.subtle.decrypt(
                { name: "RSA-OAEP" },
                privateKey,
                this.base64ToBuffer(encryptedBase64)
            );
        },

        //============Storage===============//

        async saveKeyToStorage(key: CryptoKey, name: string = "master_key") {
            const db = await openDB();
            const tx = db.transaction(STORE_NAME, "readwrite");
            tx.objectStore(STORE_NAME).put(key, name);
            return new Promise((res) => (tx.oncomplete = res));
        },

        async loadKeyFromStorage(name: string = "master_key"): Promise<CryptoKey | null> {
            const db = await openDB();
            const tx = db.transaction(STORE_NAME, "readonly");
            const request = tx.objectStore(STORE_NAME).get(name);
            return new Promise((res) => {
                request.onsuccess = () => res(request.result || null);
                request.onerror = () => res(null);
            });
        },

        async clearAllKeys() {
            const db = await openDB();
            const tx = db.transaction(STORE_NAME, "readwrite");
            tx.objectStore(STORE_NAME).delete("master_key");
            tx.objectStore(STORE_NAME).delete("exchange_private_key");
            return new Promise((res) => (tx.oncomplete = res));
        },

        //============Generate Keys===============//

        async deriveMasterKey(password: string, salt: string): Promise<CryptoKey> {
            const encoder = new TextEncoder();
            const baseKey = await window.crypto.subtle.importKey(
                "raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]
            );

            return window.crypto.subtle.deriveKey(
                { 
                    name: "PBKDF2", 
                    salt: encoder.encode(salt), 
                    iterations: 600000, 
                    hash: "SHA-256" 
                },
                baseKey,
                { name: "AES-GCM", length: 256 },
                true,
                ["encrypt", "decrypt"]
            );
        },

        async generateUniqueSalt(length: number = 16): Promise<string> {
            const array = new Uint8Array(length);
            window.crypto.getRandomValues(array);

            return Array.from(array)
                .map(b => b.toString(16).padStart(2, '0'))
                .join('');
        },

        async generateProjectKey(): Promise<CryptoKey> {
            return await window.crypto.subtle.generateKey(
                { name: "AES-GCM", length: 256 },
                true,
                ["encrypt", "decrypt"]
            );
        },

        //============Import|Export===============//

        async exportProjectKey(key: CryptoKey): Promise<string> {
            const exported = await window.crypto.subtle.exportKey("raw", key);
            return this.bufferToBase64(exported);
        },

        async importProjectKey(rawKeyStr: string): Promise<CryptoKey> {
            const buf = this.base64ToBuffer(rawKeyStr);
            return await window.crypto.subtle.importKey(
                "raw", buf, { name: "AES-GCM" }, true, ["encrypt", "decrypt"]
            );
        },

        //============Projects===============//

        async hashTag(tagName: string, salt: string, projectId: string): Promise<string> {
            const encoder = new TextEncoder();
            
            // const data = encoder.encode(tagName.toLowerCase() + salt);
            const data = encoder.encode(tagName.toLowerCase() + salt + projectId);
            const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
            return _bufferToBase64(hashBuffer);
        },

        async unwrapProjectKey(data: any, masterKey: CryptoKey | null, exchangePrivateKey: CryptoKey | null): Promise<CryptoKey> {
            let rawKeyBase64: string;
            const keyIv = data.keyIv || data.KeyIv;
            const encKey = data.encryptedProjectKey || data.EncryptedProjectKey;

            if (!encKey || !keyIv) {
                throw new Error("Project key missing");
            }

            if (keyIv === "RSA") {
                if (!exchangePrivateKey) throw new Error("RSA private key missing");
                rawKeyBase64 = await this.unwrapProjectKeyWithRSA(encKey, exchangePrivateKey);
            } else {
                if (!masterKey) throw new Error("Master key missing");
                rawKeyBase64 = await this.decrypt(encKey, keyIv, masterKey);
            }
            return await this.importProjectKey(rawKeyBase64);
        },

        async unwrapProjectKeyWithRSA(wrappedKeyBase64: string, privateKey: CryptoKey): Promise<string> {
            const encryptedBuffer = this.base64ToBuffer(wrappedKeyBase64);
            const decryptedBuffer = await window.crypto.subtle.decrypt(
                { name: "RSA-OAEP" },
                privateKey,
                encryptedBuffer
            );

            return this.bufferToBase64(decryptedBuffer);
        },

        //============SigningKey===============//

        async generateSigningKeyPair(): Promise<CryptoKeyPair> {
            return window.crypto.subtle.generateKey(
                {
                    name: "ECDSA",
                    namedCurve: "P-256", 
                },
                true,
                ["sign", "verify"]
            );
        },

        async packPrivateKey(privateKey: CryptoKey, masterKey: CryptoKey) {
            const exported = await window.crypto.subtle.exportKey("pkcs8", privateKey);
            const iv = window.crypto.getRandomValues(new Uint8Array(12));
            const encrypted = await window.crypto.subtle.encrypt(
                { name: "AES-GCM", iv },
                masterKey,
                exported
            );

            return {
                encryptedKey: _bufferToBase64(encrypted),
                iv: _bufferToBase64(iv)
            };
        },

        async unpackPrivateKey(encryptedKeyStr: string, ivStr: string, masterKey: CryptoKey, keyType: 'signing' | 'exchange'): Promise<CryptoKey> {
            const decrypted = await window.crypto.subtle.decrypt(
                { name: "AES-GCM", iv: _base64ToBuffer(ivStr) },
                masterKey,
                _base64ToBuffer(encryptedKeyStr)
            );

            const importParams = keyType === 'signing' 
            ? { name: "ECDSA", namedCurve: "P-256" } 
            : { name: "RSA-OAEP", hash: "SHA-256" };

            const usages: KeyUsage[] = keyType === 'signing' 
            ? ["sign"] 
            : ["decrypt"];


            return window.crypto.subtle.importKey(
                "pkcs8",
                decrypted,
                importParams,
                false,
                usages
            );
        },

        async exportPublicKey(key: CryptoKey): Promise<string> {
            const exported = await window.crypto.subtle.exportKey("spki", key);
            return _bufferToBase64(exported);
        },


        //============ExchangeKey===============//

        async generateExchangeKeyPair(): Promise<CryptoKeyPair> {
            return await window.crypto.subtle.generateKey(
                {
                    name: "RSA-OAEP",
                    modulusLength: 2048,
                    publicExponent: new Uint8Array([1, 0, 1]),
                    hash: "SHA-256",
                },
                true, 
                ["encrypt", "decrypt"]
            );
        },

        async exportExchangePublicKey(key: CryptoKey): Promise<string> {
            const exported = await window.crypto.subtle.exportKey("spki", key);
            return this.bufferToBase64(exported);
        },

        async importExchangePublicKey(keyStr: string): Promise<CryptoKey> {
            return await window.crypto.subtle.importKey(
                "spki",
                this.base64ToBuffer(keyStr),
                { name: "RSA-OAEP", hash: "SHA-256" },
                false,
                ["encrypt"]
            );
        },


        async signData(privateKey: CryptoKey, data: string): Promise<string> {
            const encoder = new TextEncoder();
            const signature = await window.crypto.subtle.sign(
                { name: "ECDSA", hash: { name: "SHA-256" } },
                privateKey,
                encoder.encode(data)
            );
            return _bufferToBase64(signature);
        }
    };