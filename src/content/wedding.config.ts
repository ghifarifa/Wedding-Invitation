export interface CoupleMember {
  fullName: string;
  nickname: string;
  photo: string;
  fatherName: string;
  motherName: string;
  instagram: string;
}

export interface WeddingEvent {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  timezoneLabel: 'WIB' | 'WITA' | 'WIT';
  venueName: string;
  address: string;
  mapsUrl: string;
}

export interface LoveStoryItem {
  date: string;
  title: string;
  text: string;
  image: string;
}

export interface GalleryItem {
  src: string;
  alt: string;
}

export interface GiftAccount {
  provider: string;
  logo: string;
  accountName: string;
  accountNumber: string;
}

export interface GiftShipping {
  recipient: string;
  address: string;
  whatsapp: string;
}

export interface WeddingConfig {
  siteTitle: string;
  coupleShortName: string;
  weddingDate: string;
  coverImage: string;
  ogImage: string;
  music: {
    src: string;
    title: string;
  };
  quote: {
    text: string;
    source: string;
  };
  bride: CoupleMember;
  groom: CoupleMember;
  events: WeddingEvent[];
  loveStory: LoveStoryItem[];
  gallery: GalleryItem[];
  gifts: {
    accounts: GiftAccount[];
    shipping: GiftShipping;
  };
  footer: {
    thanksText: string;
    credit: string;
  };
}

export const wedding: WeddingConfig = {
  siteTitle: 'The Wedding of Zhilan & Sinta', // TODO(owner)
  coupleShortName: 'Zhilan & Sinta', // TODO(owner)
  weddingDate: '2027-06-12T08:00:00+07:00', // TODO(owner) ISO with WIB offset
  coverImage: '/images/cover.jpg', // TODO(owner) ganti dengan /images/cover.webp
  ogImage: '/images/og-placeholder.svg', // TODO(owner) ganti dengan /images/og.jpg (1200x630)
  music: {
    src: '/audio/song.wav', // TODO(owner) ganti dengan /audio/song.mp3 bebas royalti atau berlisensi
    title: 'Harmoni Senja (Placeholder)', // TODO(owner)
  },
  quote: {
    // TODO(owner) e.g. Quranic verse or meaningful quote
    text: 'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan-pasangan dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.',
    source: 'QS. Ar-Rum: 21',
  },
  bride: {
    // TODO(owner)
    fullName: 'Sinta Hanafiah, S.Pd.',
    nickname: 'Sinta',
    photo: '/images/bride-placeholder.svg',
    fatherName: '[nama ayah]',
    motherName: '[nama ibu]',
    instagram: 'https://instagram.com/sintahanafiah',
  },
  groom: {
    // TODO(owner)
    fullName: 'Zhilan Faliq Fauzan, S.E.',
    nickname: 'Zhilan',
    photo: '/images/groom-placeholder.svg',
    fatherName: 'Yusuf Budiana',
    motherName: 'Enung Sumaryati',
    instagram: 'https://instagram.com/zhilanfaliq',
  },
  events: [
    {
      // TODO(owner)
      id: 'akad',
      title: 'Akad Nikah',
      date: '2027-06-12',
      startTime: '08:00',
      endTime: '10:00',
      timezoneLabel: 'WIB',
      venueName: 'Pendopo Taman Sari',
      address: 'Jl. Kemang Timur No. 48, Jakarta Selatan',
      mapsUrl: 'https://maps.google.com/?q=Kemang+Timur+Jakarta+Selatan',
    },
    {
      // TODO(owner)
      id: 'resepsi',
      title: 'Resepsi',
      date: '2027-06-12',
      startTime: '11:00',
      endTime: '14:00',
      timezoneLabel: 'WIB',
      venueName: 'Pendopo Taman Sari',
      address: 'Jl. Kemang Timur No. 48, Jakarta Selatan',
      mapsUrl: 'https://maps.google.com/?q=Kemang+Timur+Jakarta+Selatan',
    },
  ],
  loveStory: [
    // TODO(owner) 3-5 items
    {
      date: 'Oktober 2022',
      title: 'Pertemuan Pertama',
      text: 'Berawal dari diskusi proyek komunitas arsitektur di Jakarta, kami mulai bertukar cerita tentang buku, kopi, dan rencana masa depan.',
      image: '/images/story-1.svg',
    },
    {
      date: 'Mei 2024',
      title: 'Melangkah Bersama',
      text: 'Dua tahun mengenal satu sama lain membawa keyakinan untuk memperjuangkan perjalanan hidup bersama dalam suka maupun duka.',
      image: '/images/story-2.svg',
    },
    {
      date: 'November 2026',
      title: 'Lamaran Keluarga',
      text: 'Dengan restu kedua orang tua dan keluarga besar, kami mengikat janji untuk menuju pelaminan pada Juni 2027.',
      image: '/images/story-3.svg',
    },
  ],
  gallery: [
    // TODO(owner) 6-12 items
    { src: '/images/gallery-1.svg', alt: 'Potret prewedding Anisa dan Raka di taman rindang' },
    { src: '/images/gallery-2.svg', alt: 'Momen kebersamaan Anisa dan Raka saat senja' },
    { src: '/images/gallery-3.svg', alt: 'Detail cincin pertunangan di atas kain linen' },
    { src: '/images/gallery-4.svg', alt: 'Anisa dan Raka berjalan di kebun teh pagi hari' },
    { src: '/images/gallery-5.svg', alt: 'Rangkaian bunga kering bernuansa earth tone' },
    { src: '/images/gallery-6.svg', alt: 'Potret hangat Anisa dan Raka tersenyum bersama' },
  ],
  gifts: {
    // TODO(owner)
    accounts: [
      {
        provider: 'BCA',
        logo: 'BCA',
        accountName: 'Sinta Hanfiah',
        accountNumber: '1234567890',
      },
      {
        provider: 'Bank Mandiri',
        logo: 'Mandiri',
        accountName: 'Zhilan Faliq Fauzan',
        accountNumber: '0987654321',
      },
    ],
    shipping: {
      recipient: 'Zhilan Faliq Fauzan',
      address: 'Jl.Pondok Mas III No. 36, Cimahi Selatan',
      whatsapp: '0851-6172-2645',
    },
  },
  footer: {
    // TODO(owner)
    thanksText:
      'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
    credit: 'Dibuat dengan penuh cinta untuk hari bahagia kami.',
  },
};
