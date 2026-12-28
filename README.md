# Sokak Kavgası: telefon sayfası

Bilgisayardaki oyunun telefon kamerası sayfası. Oyundaki karekodla açılır.

- Vücut takibi telefonda yapılır. Oyuna yalnız eklem noktaları gider.
- Telefon oyuna doğrudan (WebRTC) bağlanır. Doğrudan yol kurulamazsa eklem noktaları şifreli olarak bir MQTT sunucusundan geçer.
- Kamera görüntüsü yalnız hareket testi ve alıştırma sayfasında, doğrudan bağlantıyla oyuncunun kendi bilgisayarına gider. Sunucudan geçmez, kaydedilmez.

`vision_bundle.mjs`, `vision_wasm_internal.*` ve `vucut.task` Google MediaPipe'tan alınmıştır (Apache 2.0, `LICENSE-MediaPipe.txt`).
