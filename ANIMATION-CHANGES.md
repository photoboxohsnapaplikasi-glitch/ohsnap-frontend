# Perubahan animasi Long Distance Photobox

- Mengganti ilustrasi kecil dengan panggung photobox pink berukuran besar, kamera, lensa, tombol, slot cetak, rel, dan kereta.
- Menyamakan animasi hero beranda dan halaman Long Distance Photobox.
- Mengatur panel ke lebar maksimum 512 px dan rasio 512:522 agar seukuran referensi desktop dan tetap responsif.
- Membuat kereta melaju bolak-balik tanpa snap saat arah berbalik.
- Membuat foto keluar sekali lalu menetap dan membatasi kilatan pada satu jepretan agar tidak ada jeda reset berkala.
- Menghapus override ukuran lama pada layar kecil yang menggeser slot cetak dan mengecilkan kereta.
- Menghilangkan label `GRATIS` di pojok panel dan caption di bawah panel.
- Menjaga tampilan diam untuk pengaturan reduced motion.

Ilustrasi foto dibuat dengan CSS tanpa menambah dependensi atau foto eksternal.

- Memperbaiki jalur kereta: posisi dianimasikan relatif terhadap lebar rel, bukan lebar kereta.
