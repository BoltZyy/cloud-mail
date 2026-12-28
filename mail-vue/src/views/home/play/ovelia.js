// ASK THE OVELIA: the only file you edit to change what Ovelia says. Everything is local: no API, no backend.
// Topics are checked from top to bottom; 'support' must stay first. A keyword matches whole words only.
export const ovelia = {
    topics: [
        {
            name: 'support',
            keywords: ['suicide', 'suicidal', 'kill myself', 'end my life', 'want to die', 'wanna die', 'self harm', 'hurt myself',
                'bunuh diri', 'ingin mati', 'mau mati', 'pengen mati', 'pingin mati', 'akhiri hidup', 'mengakhiri hidup',
                'menyakiti diri', 'melukai diri', 'nyakitin diri'],
            en: ['I am really glad you said it. You deserve real help from a person, not a little character on a page. If you might be in danger now, call your local emergency number, and tell someone you trust that you should not be alone.'],
            id: ['Aku senang kamu mengatakannya. Kamu pantas dibantu orang sungguhan, bukan karakter kecil di halaman web. Kalau kamu sedang dalam bahaya, hubungi 112, dan beri tahu orang yang kamu percaya bahwa kamu tidak sebaiknya sendirian.'],
        },
        {
            name: 'who',
            keywords: ['who are you', 'your name', 'ovelia', 'siapa kamu', 'kamu siapa', 'namamu'],
            en: ['I am Ovelia, a small voice in this corner. I answer from a little book of replies kept on this page.', 'Ovelia. Part lantern, part notebook, and happy to keep you company for a minute.'],
            id: ['Aku Ovelia, suara kecil di sudut ini. Jawabanku berasal dari buku balasan kecil di halaman ini.', 'Ovelia. Setengah lentera, setengah buku catatan, dan senang menemanimu sebentar.'],
        },
        {
            name: 'mood',
            keywords: ['sad', 'tired', 'lonely', 'stressed', 'anxious', 'sedih', 'capek', 'lelah', 'kesepian', 'stres', 'cemas'],
            en: ['That sounds heavy. Is there someone you could send a short message to today?', 'You do not have to fix everything tonight. Water, a short walk, or a message to a friend can be a start.'],
            id: ['Kedengarannya berat. Adakah seseorang yang bisa kamu kirimi pesan singkat hari ini?', 'Tidak perlu membereskan semuanya malam ini. Minum air, jalan sebentar, atau menyapa teman sudah cukup untuk mulai.'],
        },
        {
            name: 'love',
            keywords: ['love', 'crush', 'date', 'relationship', 'cinta', 'gebetan', 'pacar', 'jodoh', 'naksir'],
            en: ['Ask a real question and listen to the whole answer. It works better than any clever line.', 'My little lantern says: be kind first, be brave second.'],
            id: ['Ajukan pertanyaan yang tulus dan dengarkan jawabannya sampai selesai. Itu lebih manjur daripada gombalan.', 'Kata lentera kecilku: baik dulu, berani kemudian.'],
        },
        {
            name: 'work',
            keywords: ['work', 'school', 'study', 'exam', 'job', 'kerja', 'sekolah', 'kuliah', 'belajar', 'ujian', 'tugas'],
            en: ['Pick the smallest piece and give it fifteen minutes. The focus timer is right here.', 'Start badly if you must. A rough first line is easier to fix than an empty page.'],
            id: ['Ambil bagian terkecil dan beri waktu lima belas menit. Pengatur fokusnya ada di sini.', 'Mulai saja walau belum rapi. Baris pertama yang kasar lebih mudah diperbaiki daripada halaman kosong.'],
        },
        {
            name: 'luck',
            keywords: ['luck', 'today', 'tomorrow', 'future', 'hoki', 'beruntung', 'hari ini', 'besok', 'masa depan'],
            en: ['I cannot see the future, but I would bet on one small good thing.', 'The coin says maybe. I say try it anyway.'],
            id: ['Aku tidak bisa melihat masa depan, tapi aku bertaruh ada satu hal kecil yang baik.', 'Kata koin: mungkin. Kataku: coba saja.'],
        },
        {
            name: 'hello',
            keywords: ['hi', 'hello', 'hey', 'halo', 'hai', 'pagi', 'malam'],
            en: ['Hello. What is on your mind?', 'Hey there. Ask me about love, work, luck, or a long day.'],
            id: ['Halo. Sedang memikirkan apa?', 'Hai. Tanya aku soal cinta, kerja, keberuntungan, atau hari yang panjang.'],
        },
    ],
    fallback: {
        en: ['I do not have a good page for that yet. Try love, work, luck, or how your day went.', 'Hmm. Say it another way and I will look again.'],
        id: ['Aku belum punya halaman yang pas untuk itu. Coba soal cinta, kerja, keberuntungan, atau harimu.', 'Hmm. Coba tanyakan dengan cara lain, nanti kucari lagi.'],
    },
}
