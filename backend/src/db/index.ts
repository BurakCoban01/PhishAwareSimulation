import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const DB_PATH = process.env.DATABASE_PATH || './data/phishaware.db';

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(DB_PATH);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database with schema
export function initDatabase(): void {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    db.exec(schema);
    seedInitialData();
    console.log('Database initialized successfully');
}

// Seed initial data for lessons, quizzes, and scenarios
function seedInitialData(): void {
    const scenarioCount = db.prepare('SELECT COUNT(*) as count FROM scenarios').get() as { count: number };

    if (scenarioCount.count === 0) {
        seedScenarios();
        seedLessons();
        seedQuizzes();
        console.log('Initial data seeded');
    }
}

function seedScenarios(): void {
    const scenarios = [
        { id: 'fake-login', title: 'Şüpheli Giriş Sayfası', description: 'Sahte bir banka giriş sayfasını tespit edin', category: 'phishing', difficulty: 'easy', icon: '🔐' },
        { id: 'urgent-invoice', title: 'Acil Fatura Bildirimi', description: 'Acil ödeme isteyen şüpheli e-posta', category: 'phishing', difficulty: 'medium', icon: '📧' },
        { id: 'bank-verify', title: 'Banka Doğrulama', description: 'Banka bilgisi isteyen sahte sayfa', category: 'phishing', difficulty: 'medium', icon: '🏦' },
        { id: 'password-reset', title: 'Şifre Sıfırlama Tuzağı', description: 'Sahte şifre sıfırlama e-postası', category: 'phishing', difficulty: 'easy', icon: '🔑' },
        { id: '2fa-bypass', title: '2FA Atlama Girişimi', description: 'İki faktörlü doğrulamayı atlamaya çalışan saldırı', category: 'phishing', difficulty: 'hard', icon: '📱' },
        { id: 'malicious-attachment', title: 'Zararlı Ek Dosya', description: 'Tehlikeli dosya indirme simülasyonu', category: 'malware', difficulty: 'medium', icon: '📎' },
        { id: 'tech-support', title: 'Teknik Destek Dolandırıcılığı', description: 'Sahte teknik destek çağrısı', category: 'social-engineering', difficulty: 'medium', icon: '🛠️' },
        { id: 'prize-claim', title: 'Ödül Kazandınız!', description: 'Sahte piyango/ödül bildirimi', category: 'phishing', difficulty: 'easy', icon: '🎁' },
        { id: 'browser-update', title: 'Tarayıcı Güncelleme Uyarısı', description: 'Sahte tarayıcı güncelleme bildirimi', category: 'malware', difficulty: 'medium', icon: '🌐' },
        { id: 'permission-request', title: 'İzin İsteği Tuzağı', description: 'Tehlikeli izin isteklerini tanıma', category: 'social-engineering', difficulty: 'hard', icon: '⚠️' },
        { id: 'social-media-alert', title: 'Sosyal Medya Uyarısı', description: 'Sahte hesap güvenlik uyarısı', category: 'phishing', difficulty: 'easy', icon: '📱' },
        { id: 'package-tracking', title: 'Kargo Takip Tuzağı', description: 'Sahte kargo takip linki', category: 'phishing', difficulty: 'medium', icon: '📦' },
    ];

    const insert = db.prepare(`
        INSERT OR IGNORE INTO scenarios (id, title, description, category, difficulty, icon)
        VALUES (@id, @title, @description, @category, @difficulty, @icon)
    `);

    for (const scenario of scenarios) {
        insert.run(scenario);
    }
}

function seedLessons(): void {
    const lessons = [
        {
            id: 'phishing-intro',
            title: 'Phishing Nedir?',
            category: 'phishing',
            difficulty: 'easy',
            order_index: 1,
            duration_minutes: 10,
            icon: '🎣',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'Tanım',
                        content: 'Phishing, saldırganların güvenilir bir kaynak gibi görünerek kişisel bilgilerinizi çalmaya çalıştığı bir siber saldırı türüdür.'
                    },
                    {
                        title: 'Yaygın Türler',
                        content: 'Email phishing, spear phishing, whaling, smishing (SMS), vishing (telefon) gibi türleri vardır.'
                    },
                    {
                        title: 'Korunma Yolları',
                        content: 'URL\'leri kontrol edin, beklenmedik e-postalara dikkat edin, hassas bilgilerinizi paylaşmadan önce doğrulayın.'
                    }
                ]
            })
        },
        {
            id: 'password-security',
            title: 'Güçlü Şifre Oluşturma',
            category: 'passwords',
            difficulty: 'easy',
            order_index: 2,
            duration_minutes: 8,
            icon: '🔒',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'Güçlü Şifre Kriterleri',
                        content: 'En az 12 karakter, büyük-küçük harf, sayı ve özel karakterler içermelidir.'
                    },
                    {
                        title: 'Şifre Yöneticileri',
                        content: 'Her hesap için benzersiz şifre kullanın ve şifre yöneticisi kullanmayı düşünün.'
                    },
                    {
                        title: 'İki Faktörlü Doğrulama',
                        content: 'Mümkün olan her yerde 2FA etkinleştirin - SMS yerine authenticator uygulaması tercih edin.'
                    }
                ]
            })
        },
        {
            id: 'social-engineering',
            title: 'Sosyal Mühendislik Saldırıları',
            category: 'social-engineering',
            difficulty: 'medium',
            order_index: 3,
            duration_minutes: 12,
            icon: '🎭',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'Nedir?',
                        content: 'İnsanları manipüle ederek gizli bilgi elde etme veya güvenlik açığı yaratma tekniğidir.'
                    },
                    {
                        title: 'Yaygın Taktikler',
                        content: 'Aciliyet yaratma, korku uyandırma, merak uyandırma, yetki taklidi yapma.'
                    },
                    {
                        title: 'Korunma',
                        content: 'Beklenmedik iletişimlere şüpheyle yaklaşın, kimlik doğrulaması talep edin, ikinci bir kanal üzerinden onaylayın.'
                    }
                ]
            })
        },
        {
            id: 'malware-basics',
            title: 'Zararlı Yazılım Türleri',
            category: 'malware',
            difficulty: 'medium',
            order_index: 4,
            duration_minutes: 10,
            icon: '🦠',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'Virüsler ve Solucanlar',
                        content: 'Kendini kopyalayan ve yayan zararlı programlardır.'
                    },
                    {
                        title: 'Fidye Yazılımı (Ransomware)',
                        content: 'Dosyalarınızı şifreleyerek fidye talep eden yazılımlar.'
                    },
                    {
                        title: 'Truva Atları',
                        content: 'Zararsız görünen ama arka planda zararlı işlemler yapan yazılımlar.'
                    },
                    {
                        title: 'Korunma',
                        content: 'Güncel antivirüs kullanın, bilinmeyen kaynaklardan dosya indirmeyin, düzenli yedekleme yapın.'
                    }
                ]
            })
        },
        {
            id: 'safe-browsing',
            title: 'Güvenli İnternet Kullanımı',
            category: 'general',
            difficulty: 'easy',
            order_index: 5,
            duration_minutes: 8,
            icon: '🌐',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'HTTPS Kontrolü',
                        content: 'Hassas işlemler yapacağınız sitelerde HTTPS ve kilit simgesini kontrol edin.'
                    },
                    {
                        title: 'Güvenli Wi-Fi Kullanımı',
                        content: 'Halka açık Wi-Fi ağlarında hassas işlemlerden kaçının, VPN kullanmayı düşünün.'
                    },
                    {
                        title: 'Tarayıcı Güvenliği',
                        content: 'Tarayıcınızı güncel tutun, şüpheli eklentilerden kaçının.'
                    }
                ]
            })
        },
        {
            id: 'data-privacy',
            title: 'Veri Gizliliği ve Koruma',
            category: 'privacy',
            difficulty: 'medium',
            order_index: 6,
            duration_minutes: 10,
            icon: '🛡️',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'Kişisel Veri Nedir?',
                        content: 'Ad, adres, telefon, e-posta, IP adresi gibi sizi tanımlamaya yarayan tüm bilgiler.'
                    },
                    {
                        title: 'Sosyal Medyada Paylaşım',
                        content: 'Konum, seyahat planları, finansal bilgiler paylaşırken dikkatli olun.'
                    },
                    {
                        title: 'Gizlilik Ayarları',
                        content: 'Tüm hesaplarınızın gizlilik ayarlarını düzenli olarak gözden geçirin.'
                    }
                ]
            })
        },
        // NEW HARD LESSONS
        {
            id: 'security-architecture',
            title: 'Siber Güvenlik Mimarisi ve Tehdit Modelleme',
            category: 'security-architecture',
            difficulty: 'hard',
            order_index: 7,
            duration_minutes: 15,
            icon: '🏗️',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'Güven Sınırları ve Tehdit Modelleme',
                        content: 'Siber güvenliğin temeli, sistemin nasıl çalıştığını ve saldırganın bu sistemi nasıl görebileceğini anlamaktan geçer. Tehdit modelleme sürecinde ilk adım, sistemin mimarisini analiz ederek "Güven Sınırları"nı (Trust Boundaries) belirlemektir. Bu sınırlar, verinin farklı güvenlik seviyeleri arasında geçiş yaptığı kritik noktalardır.'
                    },
                    {
                        title: 'STRIDE Metodolojisi',
                        content: 'STRIDE; Spoofing (Kimlik Taklidi), Tampering (Veri Değiştirme), Repudiation (İnkar), Information Disclosure (Bilgi İfşası), Denial of Service (Hizmet Engelleme) ve Elevation of Privilege (Yetki Yükseltme) başlıkları altında tehditleri kategorize eder. Bu yöntem, geliştiricilerin "ne ters gidebilir?" sorusuna yapılandırılmış cevaplar bulmasını sağlar.'
                    },
                    {
                        title: 'MITRE ATT&CK Çerçevesi',
                        content: 'Teorik risklerin gerçek dünyadaki karşılıklarını anlamak için MITRE ATT&CK çerçevesinden yararlanılır. Bu bilgi tabanı, saldırganların kullandığı taktik, teknik ve prosedürleri (TTP) detaylandırarak savunmacılara saldırı yaşam döngüsü boyunca nelerle karşılaşabileceklerini gösterir.'
                    }
                ]
            })
        },
        {
            id: 'network-security-advanced',
            title: 'Savunmacılar İçin Ağ Güvenliği',
            category: 'network-security',
            difficulty: 'hard',
            order_index: 8,
            duration_minutes: 15,
            icon: '🌐',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'OSI ve TCP/IP Modelleri',
                        content: 'Ağ güvenliği, verinin A noktasından B noktasına nasıl taşındığını yöneten OSI ve TCP/IP referans modellerini derinlemesine anlamakla başlar. Fiziksel katmandan uygulama katmanına kadar her seviye, saldırganlar için farklı istismar fırsatları sunar.'
                    },
                    {
                        title: 'Protokol Analizi',
                        content: 'DNS, ARP ve HTTP gibi protokoller, saldırıların tespiti için en zengin veri kaynaklarını sunar. DNS sorguları C2 haberleşmesini ifşa ederken, ARP trafiği MitM girişimlerini ele verebilir. Protokollerin normal davranışını bilmek, anormallikleri tespit etmeyi mümkün kılar.'
                    },
                    {
                        title: 'Packet Capture ve Flow Data',
                        content: 'PCAP trafiğin mikroskobik incelemesini sunar, Flow verileri ise trafiğin üst verisini (kim, kiminle, ne zaman konuştu) sunarak büyük ağlarda anomali tespiti yapılmasına olanak tanır. Modern SOC ekipleri bu iki yöntemi hibrit kullanır.'
                    }
                ]
            })
        },
        {
            id: 'tls-security',
            title: 'TLS ve Güvenli İletişim Mimarisi',
            category: 'cryptography',
            difficulty: 'hard',
            order_index: 9,
            duration_minutes: 15,
            icon: '🔐',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'TLS Handshake',
                        content: 'Transport Layer Security (TLS), modern internetin güvenliğini sağlayan protokoldür. TLS 1.2 ve TLS 1.3 arasındaki farklar, el sıkışma süresini kısaltmak ve güvensiz algoritmaları temizlemek üzerine kuruludur. curl -v veya openssl gibi araçlarla analiz edilebilmesi kritik bir yetkinliktir.'
                    },
                    {
                        title: 'Perfect Forward Secrecy',
                        content: 'PFS, her oturum için geçici anahtarlar üretilmesini sağlar. Sunucunun ana özel anahtarı çalınsa bile geçmişte kaydedilmiş şifreli trafiğin çözülmesini engeller. ECDHE gibi algoritmaların kullanılması, "şimdi kaydet, sonra çöz" stratejisini etkisiz hale getirir.'
                    },
                    {
                        title: 'TLS Sıkılaştırma',
                        content: 'SSLv3, TLS 1.0 gibi eski protokollerin ve RC4, 3DES gibi zayıf şifreleme algoritmalarının devre dışı bırakılması zorunludur. HSTS gibi mekanizmalar SSL Stripping saldırılarını ve kullanıcı hatalarını proaktif olarak engeller.'
                    }
                ]
            })
        },
        {
            id: 'pki-operations',
            title: 'PKI ve Sertifika Operasyonları',
            category: 'cryptography',
            difficulty: 'hard',
            order_index: 10,
            duration_minutes: 15,
            icon: '📜',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'Güven Zinciri',
                        content: 'PKI, dijital dünyada kimlik doğrulama ve güvenin temelini oluşturur. Root CA, Intermediate CA ve sunucu sertifikaları arasındaki "Güven Zinciri" ile çalışır. Tarayıcılar, bir sertifikaya güvenmek için bu zincirin kırılmadan güvenilir bir kök otoriteye kadar takip edilebilmesini şart koşar.'
                    },
                    {
                        title: 'Sertifika İptal ve OCSP',
                        content: 'CRL ve OCSP gibi iptal mekanizmaları teoride güvenlik sağlar ancak pratikte sınırlı koruma sunar. Modern anlayışta sertifika sürelerini kısaltmak (90 gün veya daha az) ve ACME protokolü ile otomatik yenileme kullanmak önerilir.'
                    },
                    {
                        title: 'Mutual TLS (mTLS)',
                        content: 'mTLS\'de hem sunucu hem istemci sertifika sunarak çift yönlü kimlik doğrulama sağlar. Mikroservis mimarilerinde, IoT cihazlarında ve yüksek güvenlikli API iletişimlerinde parolasız, kriptografik tabanlı erişim kontrolü sunar.'
                    }
                ]
            })
        },
        {
            id: 'authentication-mfa',
            title: 'Kimlik Doğrulama ve MFA',
            category: 'iam',
            difficulty: 'hard',
            order_index: 11,
            duration_minutes: 15,
            icon: '👤',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'Authentication vs Authorization',
                        content: 'Kimlik doğrulama (Authentication), bir kullanıcının iddia ettiği kişi olduğunu kanıtlama sürecidir. Yetkilendirmeden (Authorization) kesin çizgilerle ayrılır. Güçlü kimlik doğrulama, "bildiğin", "sahip olduğun" ve "olduğun" faktörlerin kombinasyonuna dayanır.'
                    },
                    {
                        title: 'Parola Güvenliği',
                        content: 'Parolalar asla düz metin saklanmamalı; geri döndürülemez hashing işlemine tabi tutulmalıdır. Rainbow Table saldırılarına karşı Salt eklenmeli ve bcrypt, Argon2 gibi iş faktörü ayarlanabilen algoritmalar kullanılmalıdır.'
                    },
                    {
                        title: 'Phishing-Resistant MFA',
                        content: 'SMS veya e-posta tabanlı OTP\'ler AiTM saldırılarıyla aşılabilir. FIDO2/WebAuthn donanım anahtarları veya Passkeys gibi oltalama dirençli yöntemler önerilir. MFA Push Fatigue saldırılarına karşı sayı eşleştirme uygulanmalıdır.'
                    }
                ]
            })
        },
        {
            id: 'modern-identity-protocols',
            title: 'Modern Kimlik Protokolleri',
            category: 'iam',
            difficulty: 'hard',
            order_index: 12,
            duration_minutes: 15,
            icon: '🔗',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'OAuth 2.0 ve OpenID Connect',
                        content: 'OAuth 2.0 yetkilendirme iskeletini oluşturarak kullanıcıların parolalarını paylaşmadan uygulamalara delege edilmiş erişim vermesini sağlar. OpenID Connect (OIDC) OAuth 2.0 üzerine inşa edilen bir kimlik katmanıdır ve modern kimlik doğrulama standardıdır.'
                    },
                    {
                        title: 'Token Güvenliği',
                        content: 'JWT yapısındaki Access Token ve ID Token\'ların doğrulanması kritiktir; imza, issuer, audience ve expiration kontrollerinin eksiksiz yapılması şarttır. Refresh Token gibi uzun ömürlü bileşenlerin güvenli saklanması ve iptal edilebilmesi hayatidir.'
                    },
                    {
                        title: 'Oturum Yönetimi',
                        content: 'Çerezler için HttpOnly, Secure ve SameSite bayrakları doğru yapılandırılmalıdır. Session Hijacking ve Fixation saldırılarına karşı oturum süreleri kısa tutulmalı, yetki değişiminde token yenilenmelidir.'
                    }
                ]
            })
        },
        {
            id: 'owasp-top10',
            title: 'OWASP Top 10 ve Web Güvenliği',
            category: 'appsec',
            difficulty: 'hard',
            order_index: 13,
            duration_minutes: 15,
            icon: '🛡️',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'OWASP Top 10 Nedir?',
                        content: 'Web uygulamaları saldırganların en birincil hedefidir ve OWASP Top 10 en kritik risklerin küresel konsensüsünü sunar. Injection ve Broken Access Control gibi maddeler, yıllardır değişmeyen ancak etkisi yıkıcı olan zafiyetlerdir. Güvenlik, tasarım aşamasının bir parçası olmalıdır.'
                    },
                    {
                        title: 'Security Misconfiguration',
                        content: 'Zafiyetlerin büyük kısmı yetersiz tasarım kararlarından kaynaklanır. Saldırganlar varsayılan şifreleri, açık hata mesajlarını veya güncellenmemiş kütüphaneleri kolayca tespit edebilir. Güvenli varsayılanlar ve güncel yazılım envanteri saldırı yüzeyini daraltır.'
                    },
                    {
                        title: 'Savunma Derinliği',
                        content: 'Tek kontrol mekanizmasına güvenmek yetersizdir. Girdi doğrulama, çıktı kodlama, güçlü kimlik doğrulama, yetkilendirme kontrolleri ve kapsamlı loglama bir arada çalışmalıdır. CI/CD süreçlerinde SAST/DAST taramaları kullanılmalıdır.'
                    }
                ]
            })
        },
        {
            id: 'access-control-vulnerabilities',
            title: 'Yetkilendirme ve Erişim Kontrolü Zafiyetleri',
            category: 'appsec',
            difficulty: 'hard',
            order_index: 14,
            duration_minutes: 15,
            icon: '🚫',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'RBAC ve ABAC Modelleri',
                        content: 'Yetkilendirme modern uygulamaların en sık başarısız olduğu alanlardan biridir. RBAC (Rol Tabanlı) ve ABAC (Özellik Tabanlı) modeller kullanılırken "En Az Yetki" prensibi temel alınmalıdır. Yetki kontrolleri istemci tarafına bırakılmamalıdır.'
                    },
                    {
                        title: 'IDOR ve BOLA',
                        content: 'En yaygın yetkilendirme hatası IDOR (Insecure Direct Object Reference) veya API dünyasındaki adıyla BOLA zafiyetidir. Sunucu, nesneye erişim isteyen kullanıcının o nesnenin sahibi olup olmadığını kontrol etmezse saldırganlar başkalarının verilerine erişebilir.'
                    },
                    {
                        title: 'Güvenli Yetkilendirme Mimarisi',
                        content: 'Kontroller merkezi, tutarlı ve sunucu tarafında yapılmalıdır. Mass Assignment gibi zafiyetlere karşı kullanıcı verisi filtrelenmeden veritabanına bağlanmamalıdır. Yetkilendirme testleri negatif senaryoları da kapsamalıdır.'
                    }
                ]
            })
        },
        {
            id: 'client-server-attacks',
            title: 'İstemci ve Sunucu Tarafı Saldırıları',
            category: 'appsec',
            difficulty: 'hard',
            order_index: 15,
            duration_minutes: 15,
            icon: '⚔️',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'Cross-Site Scripting (XSS)',
                        content: 'İstemci tarafı saldırıların kralı olan XSS, saldırganların güvenilir bir web sitesi üzerinden kurbanların tarayıcılarında zararlı kod çalıştırmasına olanak tanır. Savunma, Output Encoding ve Content Security Policy (CSP) ile sağlanır.'
                    },
                    {
                        title: 'Cross-Site Request Forgery (CSRF)',
                        content: 'CSRF, tarayıcıların otomatik kimlik bilgisi gönderme davranışını istismar eder. Kurbanın haberi olmadan işlem yapmasını sağlar. Anti-CSRF Token\'ları ve SameSite cookie özelliği ile engellenir.'
                    },
                    {
                        title: 'Server-Side Request Forgery (SSRF)',
                        content: 'SSRF, saldırganın web uygulamasını proxy olarak kullanarak iç ağdaki sunuculara veya bulut metadata servislerine istek gönderilmesine neden olur. Dış istekler sıkı izin listesiyle sınırlandırılmalıdır.'
                    }
                ]
            })
        },
        {
            id: 'applied-cryptography',
            title: 'Uygulamalı Kriptografi İlkeleri',
            category: 'cryptography',
            difficulty: 'hard',
            order_index: 16,
            duration_minutes: 15,
            icon: '🔑',
            content: JSON.stringify({
                sections: [
                    {
                        title: 'Şifreleme vs Hashing',
                        content: 'Şifreleme (Encryption) gizliliği sağlarken, Özetleme (Hashing) veri bütünlüğünü doğrular. Bu kavramların karıştırılması ciddi zafiyetlere yol açar. Simetrik şifreleme hız için, Asimetrik şifreleme anahtar değişimi ve dijital imzalar için kullanılır.'
                    },
                    {
                        title: 'Authenticated Encryption',
                        content: 'AES-GCM gibi modern modlar hem gizlilik hem bütünlük sağlar, ancak Nonce değerinin tekrar kullanılması şifrelemeyi tamamen kırabilir. "Kendi kriptonu yazma" ilkesi, uygulama hatalarından kaçınmak için hayati kuraldır.'
                    },
                    {
                        title: 'Anahtar Yönetimi ve CSPRNG',
                        content: 'Güvenlik işlemlerinde standart rastgele fonksiyonlar yerine CSPRNG kullanılmalıdır. Anahtar yönetimi; anahtarların güvenli üretimi, saklanması (HSM, KMS), düzenli rotasyonu, şifrelemenin kendisi kadar önemlidir.'
                    }
                ]
            })
        }
    ];

    const insert = db.prepare(`
        INSERT OR IGNORE INTO lessons (id, title, category, difficulty, content, order_index, duration_minutes, icon)
        VALUES (@id, @title, @category, @difficulty, @content, @order_index, @duration_minutes, @icon)
    `);

    for (const lesson of lessons) {
        insert.run(lesson);
    }
}

function seedQuizzes(): void {
    const quizzes = [
        {
            id: 'phishing-quiz',
            title: 'Phishing Farkındalık Testi',
            category: 'phishing',
            difficulty: 'easy',
            passing_score: 70,
            icon: '🎣',
            questions: JSON.stringify([
                {
                    id: 'q1',
                    question: 'Hangisi bir phishing e-postasının belirtisi DEĞİLDİR?',
                    options: ['Acil eylem isteği', 'Yazım hataları', 'Resmi şirket logosu', 'Şüpheli gönderen adresi'],
                    correct: 2,
                    explanation: 'Saldırganlar resmi logoları kolayca kopyalayabilir. Logo varlığı güvenlik garantisi değildir.'
                },
                {
                    id: 'q2',
                    question: 'Şüpheli bir e-posta aldığınızda ne yapmalısınız?',
                    options: ['Hemen linklere tıklayın', 'Göndereni resmi kanaldan doğrulayın', 'E-postayı herkese iletin', 'Ekleri indirin'],
                    correct: 1,
                    explanation: 'Şüpheli iletişimleri her zaman ayrı ve güvenilir bir kanal üzerinden doğrulayın.'
                },
                {
                    id: 'q3',
                    question: 'Spear phishing nedir?',
                    options: ['Rastgele toplu e-posta', 'Belirli kişileri hedefleyen özelleştirilmiş saldırı', 'Telefon dolandırıcılığı', 'SMS ile yapılan saldırı'],
                    correct: 1,
                    explanation: 'Spear phishing, belirli kişi veya kuruluşları hedefleyen, kişiselleştirilmiş phishing saldırısıdır.'
                },
                {
                    id: 'q4',
                    question: 'URL kontrol ederken neye dikkat etmelisiniz?',
                    options: ['Sadece renklere', 'Domain adının doğruluğuna', 'Sayfa uzunluğuna', 'Resimlere'],
                    correct: 1,
                    explanation: 'Saldırganlar benzer görünen domain adları kullanır (örn: arnazon.com yerine amazon.com).'
                },
                {
                    id: 'q5',
                    question: 'Hangisi güvenli bir bağlantı göstergesidir?',
                    options: ['http://', 'https://', 'ftp://', 'www'],
                    correct: 1,
                    explanation: 'HTTPS bağlantının şifreli olduğunu gösterir, ancak tek başına sitenin güvenilir olduğu anlamına gelmez.'
                }
            ])
        },
        {
            id: 'password-quiz',
            title: 'Şifre Güvenliği Testi',
            category: 'passwords',
            difficulty: 'easy',
            passing_score: 70,
            icon: '🔒',
            questions: JSON.stringify([
                {
                    id: 'q1',
                    question: 'Güçlü bir şifre minimum kaç karakter olmalıdır?',
                    options: ['6', '8', '12', '4'],
                    correct: 2,
                    explanation: 'Modern standartlara göre minimum 12 karakter önerilmektedir.'
                },
                {
                    id: 'q2',
                    question: 'En güvenli 2FA yöntemi hangisidir?',
                    options: ['SMS kodu', 'E-posta kodu', 'Authenticator uygulaması', 'Güvenlik sorusu'],
                    correct: 2,
                    explanation: 'Authenticator uygulamaları SMS\'in aksine SIM swapping saldırılarına karşı koruma sağlar.'
                },
                {
                    id: 'q3',
                    question: 'Şifreleri nasıl saklamalısınız?',
                    options: ['Tarayıcıda', 'Kağıtta', 'Şifre yöneticisinde', 'Telefon notlarında'],
                    correct: 2,
                    explanation: 'Şifre yöneticileri şifreleri şifreli olarak saklar ve güvenli şifre üretir.'
                },
                {
                    id: 'q4',
                    question: 'Aynı şifreyi birden fazla sitede kullanmak neden tehlikelidir?',
                    options: ['Hatırlaması zor', 'Bir site sızarsa hepsi tehlikeye girer', 'Yasal değil', 'Yavaş çalışır'],
                    correct: 1,
                    explanation: 'Bir site hacklendiğinde, saldırganlar aynı şifreyi diğer hesaplarınızda dener (credential stuffing).'
                }
            ])
        },
        {
            id: 'malware-quiz',
            title: 'Zararlı Yazılım Testi',
            category: 'malware',
            difficulty: 'medium',
            passing_score: 70,
            icon: '🦠',
            questions: JSON.stringify([
                {
                    id: 'q1',
                    question: 'Ransomware ne yapar?',
                    options: ['Bilgisayarı hızlandırır', 'Dosyaları şifreleyip fidye ister', 'Virüs tarar', 'İnternet hızını artırır'],
                    correct: 1,
                    explanation: 'Ransomware dosyalarınızı şifreler ve çözüm için kripto para talep eder.'
                },
                {
                    id: 'q2',
                    question: 'Truva atı nasıl çalışır?',
                    options: ['Kendini kopyalar', 'Zararsız görünüp arka planda zarar verir', 'İnterneti keser', 'Ekranı dondurur'],
                    correct: 1,
                    explanation: 'Truva atları meşru yazılım gibi görünür ama gizlice zararlı işlemler yapar.'
                },
                {
                    id: 'q3',
                    question: 'E-posta ekini açmadan önce ne yapmalısınız?',
                    options: ['Hemen açın', 'Göndereni ve beklenen bir ek olup olmadığını doğrulayın', 'Herkese iletin', 'Bilgisayarı yeniden başlatın'],
                    correct: 1,
                    explanation: 'Beklenmedik ekler zararlı yazılım içerebilir. Her zaman göndereni doğrulayın.'
                },
                {
                    id: 'q4',
                    question: 'Hangisi zararlı yazılımdan korunma yöntemidir?',
                    options: ['Antivirüs kullanmamak', 'Tüm ekleri açmak', 'Düzenli yedekleme yapmak', 'Güncellemeleri ertelemek'],
                    correct: 2,
                    explanation: 'Düzenli yedekleme, ransomware durumunda verilerinizi kurtarmanızı sağlar.'
                }
            ])
        },
        {
            id: 'social-eng-quiz',
            title: 'Sosyal Mühendislik Testi',
            category: 'social-engineering',
            difficulty: 'medium',
            passing_score: 70,
            icon: '🎭',
            questions: JSON.stringify([
                {
                    id: 'q1',
                    question: 'Sosyal mühendislik saldırılarında en çok kullanılan taktik hangisidir?',
                    options: ['Aciliyet yaratma', 'Reklam gösterme', 'Oyun oynama', 'Müzik çalma'],
                    correct: 0,
                    explanation: 'Aciliyet, insanların düşünmeden hareket etmesine neden olur.'
                },
                {
                    id: 'q2',
                    question: 'Pretexting nedir?',
                    options: ['Mesaj yazma', 'Sahte kimlik/hikaye oluşturma', 'Dosya indirme', 'Video izleme'],
                    correct: 1,
                    explanation: 'Saldırganlar güvenilir bir kimlik (IT personeli, banka görevlisi) taklit eder.'
                },
                {
                    id: 'q3',
                    question: 'Bir arayan IT departmanından olduğunu söyleyip şifrenizi isterse ne yapmalısınız?',
                    options: ['Hemen verin', 'Reddedip resmi kanaldan doğrulayın', 'E-posta ile gönderin', 'Meslektaşlarınıza sorun'],
                    correct: 1,
                    explanation: 'Meşru IT personeli asla telefonda şifre istemez. Her zaman ayrı bir kanaldan doğrulayın.'
                },
                {
                    id: 'q4',
                    question: 'Tailgating/Piggybacking nedir?',
                    options: ['Online alışveriş', 'Yetkisiz kişinin yetkili birinin arkasından güvenli alana girmesi', 'Dosya paylaşımı', 'Video konferans'],
                    correct: 1,
                    explanation: 'Fiziksel güvenlik ihlalidir. Kapıyı arkadaki bilinmeyen kişiye tutmayın.'
                }
            ])
        },
        // NEW HARD QUIZZES
        {
            id: 'threat-modeling-quiz',
            title: 'Tehdit Modelleme Testi',
            category: 'security-architecture',
            difficulty: 'hard',
            passing_score: 70,
            icon: '🏗️',
            questions: JSON.stringify([
                {
                    id: 'q1',
                    question: 'Güven Sınırları (Trust Boundaries) belirlenirken, yetki yükseltme ihtimalinin en yüksek olduğu nokta hangisidir?',
                    options: ['Aynı güvenlik seviyesindeki iki web sunucusu arası', 'Şifrelenmiş veritabanı yedeğinin soğuk depolamaya aktarılması', 'Farklı güvenlik bağlamlarına sahip web uygulaması ile veritabanı arası', 'DMZ bölgesindeki Load Balancer\'dan Web Sunucusuna giden trafik'],
                    correct: 2,
                    explanation: 'Güven sınırları, farklı yetki ve güvenlik seviyelerinin kesiştiği yerlerdir. Web uygulaması ile veritabanı arası en kritik noktadır.'
                },
                {
                    id: 'q2',
                    question: 'STRIDE metodolojisine göre, "Elevation of Privilege" tehdidi hangi saldırı tekniğiyle ilişkilidir?',
                    options: ['E-posta taklidi ile sisteme giriş', 'Ağ trafiği dinleme', 'Buffer Overflow ile root yetkisinde kod çalıştırma', 'Veritabanını şifreleyerek fidye isteme'],
                    correct: 2,
                    explanation: 'Elevation of Privilege, saldırganın yetkilerinin ötesine geçmesidir. Buffer Overflow ile root erişimi bunun klasik örneğidir.'
                },
                {
                    id: 'q3',
                    question: 'DFD ve STRIDE eşleşmesinde, "Data Store" için en kritik tehdit ikilisi hangisidir?',
                    options: ['Spoofing ve Elevation of Privilege', 'Tampering ve Information Disclosure', 'Repudiation ve Spoofing', 'Denial of Service ve Elevation of Privilege'],
                    correct: 1,
                    explanation: 'Veri depoları için en büyük risk, verinin değiştirilmesi (Tampering) veya sızdırılmasıdır (Information Disclosure).'
                },
                {
                    id: 'q4',
                    question: 'MITRE ATT&CK ile Cyber Kill Chain arasındaki temel fark nedir?',
                    options: ['Kill Chain sadece zararlı yazılım odaklıdır', 'Kill Chain lineer süreç, ATT&CK TTP matrisini sunar', 'ATT&CK sadece bulut sistemlerine odaklanır', 'ATT&CK bir risk yönetim aracıdır'],
                    correct: 1,
                    explanation: 'Kill Chain saldırıyı sıralı bir zincir olarak görür. ATT&CK ise saldırganın sistem içi hareketlerini detaylı matris yapısında inceler.'
                },
                {
                    id: 'q5',
                    question: 'Payment Gateway entegrasyonunda MitM saldırısı STRIDE modelinde hangi başlıkta ele alınır?',
                    options: ['Spoofing', 'Repudiation', 'Sadece Tampering', 'Hem Tampering hem Information Disclosure'],
                    correct: 3,
                    explanation: 'MitM saldırısı veriyi okuyabilir (Information Disclosure) veya değiştirebilir (Tampering). Her iki kategoriyi de kapsar.'
                }
            ])
        },
        {
            id: 'network-security-quiz',
            title: 'Ağ Güvenliği Temelleri Testi',
            category: 'network-security',
            difficulty: 'hard',
            passing_score: 70,
            icon: '🌐',
            questions: JSON.stringify([
                {
                    id: 'q1',
                    question: 'Yanal hareketi ve beaconing aktivitelerini tespit etmek için disk-dostu en uygun yöntem hangisidir?',
                    options: ['Tüm portlarda Full Packet Capture', 'Sadece HTTP başlıklarını loglama', 'NetFlow/IPFIX Flow Data analizi', 'Sadece Firewall Deny logları'],
                    correct: 2,
                    explanation: 'Flow verileri trafik hacmi ve bağlantı sürelerini kaydeder. Uzun süreli trend analizi için disk dostu ve etkili yöntemdir.'
                },
                {
                    id: 'q2',
                    question: 'Session Hijacking saldırıları OSI modelinin hangi katmanında gerçekleşir?',
                    options: ['Session Layer (L5) / Network Layer (L3)', 'Application Layer (L7) / Application Layer (L7)', 'Transport Layer (L4) / Data Link Layer (L2)', 'Network Layer (L3) / Physical Layer (L1)'],
                    correct: 1,
                    explanation: 'Oturum yönetimi (Cookie, Token) modern web\'de Uygulama Katmanında (HTTP) yapılır ve taşınır.'
                },
                {
                    id: 'q3',
                    question: 'ARP Spoofing/Poisoning hangi protokolün zafiyetini kullanır?',
                    options: ['UDP Protokolü', 'TCP Protokolü', 'ARP Protokolü', 'DHCP Protokolü'],
                    correct: 2,
                    explanation: 'ARP IP adreslerini MAC adreslerine çevirir. ARP Spoofing ile saldırgan Gateway\'in IP\'sini kendi MAC\'iyle eşleştirir.'
                },
                {
                    id: 'q4',
                    question: 'Private IP (192.168.1.x) den dış sunucuya ping atıldığında sunucunun gördüğü kaynak IP nedir?',
                    options: ['192.168.1.x - Routing', 'Gateway\'in Public IP\'si - NAT', '127.0.0.1 - Loopback', 'Broadcast Adresi - Switching'],
                    correct: 1,
                    explanation: 'Private IP adresleri internette yönlendirilemez. NAT cihazı kaynak IP\'yi kendi Public IP\'siyle değiştirir.'
                },
                {
                    id: 'q5',
                    question: 'HTTP protokolünde istemcinin kabul ettiği ve sunucunun gönderdiği içerik türü hangi başlık çiftiyle belirlenir?',
                    options: ['User-Agent ve Server', 'Host ve Location', 'Accept ve Content-Type', 'Referer ve Origin'],
                    correct: 2,
                    explanation: 'İstemci Accept başlığı ile ne kabul ettiğini, sunucu Content-Type ile ne gönderdiğini belirtir.'
                }
            ])
        },
        {
            id: 'tls-crypto-quiz',
            title: 'TLS ve Kriptografi Testi',
            category: 'cryptography',
            difficulty: 'hard',
            passing_score: 70,
            icon: '🔐',
            questions: JSON.stringify([
                {
                    id: 'q1',
                    question: 'TLS 1.3\'te zorunlu olan Perfect Forward Secrecy (PFS) hangi riski ortadan kaldırır?',
                    options: ['Aktif oturum ele geçirme', 'Private Key ele geçirilse bile geçmiş trafiğin çözülmesi', 'Sahte sertifika kabul edilmesi', 'DoS saldırıları'],
                    correct: 1,
                    explanation: 'PFS her oturum için geçici anahtarlar üretir. Sunucunun ana anahtarı çalınsa bile geçmiş trafik deşifre edilemez.'
                },
                {
                    id: 'q2',
                    question: 'Wildcard Sertifika (*.ornek.com) kullanımındaki en büyük güvenlik riski nedir?',
                    options: ['Şifreleme gücü düşüktür', 'Tarayıcılar uyarı verir', 'Bir subdomain ele geçirilirse diğer tüm subdomainler taklit edilebilir', 'Sadece 3 ay geçerlidir'],
                    correct: 2,
                    explanation: 'Wildcard sertifikalar "Blast Radius"u artırır. Bir sunucuda key çalınırsa tüm subdomainler tehlikeye girer.'
                },
                {
                    id: 'q3',
                    question: 'OCSP Stapling yönteminin sağladığı temel avantaj nedir?',
                    options: ['CA bağımlılığını kaldırır ve istemci gizliliğini korur', 'Sertifika süresini uzatır', 'Sadece Root sertifikalarını kontrol eder', 'İstemci doğrulama gerektirmez'],
                    correct: 0,
                    explanation: 'OCSP Stapling\'de sunucu CA\'dan aldığı yanıtı TLS handshake\'e ekler. İstemci CA\'ya sormak zorunda kalmaz.'
                },
                {
                    id: 'q4',
                    question: 'mTLS (Mutual TLS) standart TLS\'den ne açıdan farklıdır?',
                    options: ['Veriler iki kez şifrelenir', 'Sadece sunucu sertifika sunar', 'Hem sunucu hem istemci sertifika sunarak kimlik doğrular', 'Sadece aynı ağ içinde çalışır'],
                    correct: 2,
                    explanation: 'mTLS\'de hem sunucu hem istemci sertifika sunarak çift yönlü kimlik doğrulama sağlar. Zero Trust için kritiktir.'
                },
                {
                    id: 'q5',
                    question: 'HSTS preload direktifi hangi saldırıyı ilk ziyarette bile engeller?',
                    options: ['Cross-Site Scripting (XSS)', 'SQL Injection', 'SSL Stripping', 'Brute Force'],
                    correct: 2,
                    explanation: 'HSTS preload, tarayıcının kaynak koduna siteye asla HTTP ile gitme kuralını gömerek SSL Stripping\'i engeller.'
                }
            ])
        },
        {
            id: 'iam-quiz',
            title: 'Kimlik ve Erişim Yönetimi Testi',
            category: 'iam',
            difficulty: 'hard',
            passing_score: 70,
            icon: '👤',
            questions: JSON.stringify([
                {
                    id: 'q1',
                    question: 'Authentication ve Authorization arasındaki farkı en iyi açıklayan senaryo hangisidir?',
                    options: ['Binaya girmek - Asansörü çağırmak', 'Pasaport kontrolü - Vizenin izin verdiği ülkelere giriş', 'Kullanıcı adı - Şifre girmek', 'VPN bağlanmak - IP almak'],
                    correct: 1,
                    explanation: 'Authentication "Sen kimsin?", Authorization "Neleri yapmaya yetkin var?" sorusuna cevap verir.'
                },
                {
                    id: 'q2',
                    question: 'Phishing-Resistant MFA yöntemi hangisidir?',
                    options: ['SMS OTP', 'E-posta Magic Link', 'Google Authenticator TOTP', 'FIDO2/WebAuthn donanım anahtarları'],
                    correct: 3,
                    explanation: 'FIDO2/WebAuthn kimlik doğrulamayı kriptografik olarak domain\'e bağlar. Sahte sitede çalışmaz.'
                },
                {
                    id: 'q3',
                    question: 'Refresh Token çalınması neden Access Token çalınmasından daha risklidir?',
                    options: ['Veritabanında şifresiz saklanır', 'Uzun süre geçerlidir ve kullanıcı müdahalesi olmadan yeni Access Token alır', 'Doğrudan şifre değiştirilebilir', 'SSL olmadan iletilebilir'],
                    correct: 1,
                    explanation: 'Refresh Token uzun ömürlüdür. Çalınması saldırganın kalıcı erişim (persistence) sağlamasına neden olur.'
                },
                {
                    id: 'q4',
                    question: 'Parola saklarken "Salt" kullanımı hangi saldırı türünü etkisiz hale getirir?',
                    options: ['Brute Force', 'Rainbow Table', 'Keylogger', 'Phishing'],
                    correct: 1,
                    explanation: 'Salt her kullanıcı için parolaya rastgele veri ekler. Aynı parolanın farklı hash\'lere sahip olmasını sağlar.'
                },
                {
                    id: 'q5',
                    question: 'Session Hijacking\'i önlemek için en etkili önlem kombinasyonu hangisidir?',
                    options: ['URL\'de Session ID taşımak', 'HttpOnly+Secure bayrakları, kısa oturum süreleri, IP/User-Agent değişiminde oturumu sonlandırma', 'Sadece LocalStorage kullanmak', 'Base64 encode Session ID'],
                    correct: 1,
                    explanation: 'HttpOnly XSS\'i, Secure dinlemeyi önler. Anomali tespiti ve kısa süreler çalınma etkisini azaltır.'
                }
            ])
        },
        {
            id: 'web-appsec-quiz',
            title: 'Web Uygulama Güvenliği ve OWASP Testi',
            category: 'appsec',
            difficulty: 'hard',
            passing_score: 70,
            icon: '🛡️',
            questions: JSON.stringify([
                {
                    id: 'q1',
                    question: 'IDOR (Insecure Direct Object Reference) zafiyeti hangi senaryoda gerçekleşir?',
                    options: ['Web formuna zararlı JavaScript kodu girilmesi', 'Veritabanına SQL enjeksiyonu', 'URL\'deki id parametresi değiştirilerek başka kullanıcının verisine erişilmesi', 'Şifrelerin düz metin saklanması'],
                    correct: 2,
                    explanation: 'IDOR, nesne referanslarının doğrudan erişime açık olması ve yetki kontrolü yapılmamasıdır.'
                },
                {
                    id: 'q2',
                    question: 'SSRF (Server-Side Request Forgery) saldırganın ne yapmasına olanak tanır?',
                    options: ['Tarayıcıda sahte pop-up açmak', 'Sunucu üzerinden iç ağdaki korumasız servislere istek göndermek', 'Kullanıcı oturum çerezlerini çalmak', 'SSL sertifikasını değiştirmek'],
                    correct: 1,
                    explanation: 'SSRF\'de saldırgan, sunucuyu proxy gibi kullanarak iç kaynaklara (metadata, internal API) istek attırır.'
                },
                {
                    id: 'q3',
                    question: 'XSS\'e karşı Input Validation tek başına neden yetersizdir?',
                    options: ['Sadece veritabanını korur', 'Blacklist atlatılabilir ve bağlama göre karakterlerin anlamı değişebilir', 'Performansı düşürür', 'Sunucuda yapılır'],
                    correct: 1,
                    explanation: 'Bir karakter bir bağlamda güvenliyken diğerinde tehlikeli olabilir. Output Encoding şarttır.'
                },
                {
                    id: 'q4',
                    question: 'Anti-CSRF Token mekanizmasının temel çalışma prensibi nedir?',
                    options: ['IP adresi kontrolü', 'Referer başlığı kontrolü', 'Her isteğe tahmin edilemez, oturuma özel rastgele token eklemek', 'Tüm istekleri HTTPS üzerinden göndermek'],
                    correct: 2,
                    explanation: 'CSRF saldırganı token\'ı okuyamaz (SOP nedeniyle). Sunucu token\'ı beklediği için saldırı başarısız olur.'
                },
                {
                    id: 'q5',
                    question: 'Security Misconfiguration kategorisine giren durum hangisidir?',
                    options: ['Hata mesajlarında stack trace ve sistem bilgileri gösterilmesi', 'CSRF korumasının varsayılan açık gelmesi', 'Şifrelerin hashlenmesi', '15 dakika hareketsizlikte oturum kapanması'],
                    correct: 0,
                    explanation: 'Detaylı hata mesajları saldırgana sistem hakkında istihbarat sağlar. Güvenli varsayılan genel mesaj göstermektir.'
                }
            ])
        },
        {
            id: 'applied-crypto-quiz',
            title: 'Uygulamalı Kriptografi Testi',
            category: 'cryptography',
            difficulty: 'hard',
            passing_score: 70,
            icon: '🔑',
            questions: JSON.stringify([
                {
                    id: 'q1',
                    question: 'AES-GCM\'de aynı Nonce değerinin tekrar kullanılması durumunda ne olur?',
                    options: ['Performans düşer', 'Sistem kendini kilitler', 'Şifreleme tamamen çöker, saldırgan plaintext elde edebilir', 'Hiçbir şey olmaz'],
                    correct: 2,
                    explanation: 'GCM bir akış şifresi gibi davranır. Nonce tekrarı keystream reuse\'a neden olur, bu felaket düzeyinde hatadır.'
                },
                {
                    id: 'q2',
                    question: 'Parolalar için SHA-256 yerine Argon2, bcrypt tercih edilmesinin teknik sebebi nedir?',
                    options: ['Çıktı boyutu daha küçüktür', 'İşlemci ve hafızayı kasten yorarak brute force\'u yavaşlatır', 'SHA-256 kırılmıştır', 'Şifreli veriyi geri döndürebilir'],
                    correct: 1,
                    explanation: 'KDF\'ler yavaştır ve donanım gücü ister. Saldırganın saniyede deneyebileceği parola sayısını düşürür.'
                },
                {
                    id: 'q3',
                    question: 'TLS gibi hibrit sistemlerde Session Key neden simetrik algoritma ile oluşturulur?',
                    options: ['Simetrik şifreleme çok daha hızlıdır ve büyük verileri işlemek için verimlidir', 'Asimetrik şifreleme kırılamaz', 'Simetrik anahtarların paylaşılmasına gerek yoktur', 'Asimetrik algoritmalar donanım desteği sunmaz'],
                    correct: 0,
                    explanation: 'Asimetrik şifreleme yavaştır. Asimetrik sadece anahtar değişimi için, veri transferi hızlı simetrik ile yapılır.'
                },
                {
                    id: 'q4',
                    question: 'Verinin bütünlüğünü ve kaynağını doğrulamak için kullanılan kriptografik yöntem hangisidir?',
                    options: ['AES Şifreleme', 'Sadece Hash alma', 'Dijital İmza', 'Base64 Encoding'],
                    correct: 2,
                    explanation: 'Dijital imza verinin özetinin Private Key ile şifrelenmesidir. Authentication, Integrity ve Non-repudiation sağlar.'
                },
                {
                    id: 'q5',
                    question: 'CSPRNG (Cryptographically Secure RNG) kavramının önemi nedir?',
                    options: ['Daha hızlı sayı üretir', 'Standart RNG tahmin edilebilir, CSPRNG entropy sağlar ve tahmin edilemezlik garantiler', 'Sadece askeri sistemlerde kullanılır', 'Her zaman aynı çıktıyı verir'],
                    correct: 1,
                    explanation: 'Standart rastgele fonksiyonlar deterministiktir ve çıktı tahmin edilebilir. Güvenlik için CSPRNG şarttır.'
                }
            ])
        }
    ];

    const insert = db.prepare(`
        INSERT OR IGNORE INTO quizzes (id, title, category, difficulty, questions, passing_score, icon)
        VALUES (@id, @title, @category, @difficulty, @questions, @passing_score, @icon)
    `);

    for (const quiz of quizzes) {
        insert.run(quiz);
    }
}

export default db;
