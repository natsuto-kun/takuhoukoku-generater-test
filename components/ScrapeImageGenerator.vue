<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <h2 class="text-xl font-semibold text-gray-800 mb-4">
      スクレイピング結果から画像生成
    </h2>

    <div v-if="!scrapeData" class="text-center py-8">
      <svg
        class="mx-auto h-12 w-12 text-gray-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900">
        スクレイピングデータがありません
      </h3>
      <p class="mt-1 text-sm text-gray-500">
        まず「Webスクレイピング」タブでWebページをスクレイピングしてください
      </p>
    </div>

    <div v-else>
      <!-- スクレイピング結果の概要 -->
      <div class="mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 class="text-lg font-medium text-gray-800 mb-2">
          スクレイピング結果
        </h3>
        <p class="text-sm text-gray-600 mb-1">
          <strong>タイトル:</strong> {{ scrapeData.title }}
        </p>
        <p class="text-sm text-gray-600 mb-1">
          <strong>説明:</strong> {{ scrapeData.description }}
        </p>
        <p class="text-sm text-gray-600">
          <strong>画像数:</strong> {{ scrapeData.images.length }}件
        </p>
      </div>

      <!-- 画像生成設定 -->
      <form @submit.prevent="generateImage" class="space-y-4">
        <!-- 使用するテキスト選択 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            メインテキスト
          </label>
          <div class="space-y-2">
            <label class="flex items-center">
              <input
                v-model="form.textSource"
                type="radio"
                value="title"
                class="mr-2"
              />
              <span class="text-sm"
                >タイトルを使用: {{ scrapeData.title }}</span
              >
            </label>
            <label class="flex items-center">
              <input
                v-model="form.textSource"
                type="radio"
                value="custom"
                class="mr-2"
              />
              <span class="text-sm">カスタムテキスト</span>
            </label>
          </div>

          <textarea
            v-if="form.textSource === 'custom'"
            v-model="form.customText"
            rows="2"
            placeholder="カスタムテキストを入力"
            class="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :disabled="loading"
          ></textarea>
        </div>

        <!-- 説明文の使用 -->
        <div>
          <label class="flex items-center">
            <input
              v-model="form.includeDescription"
              type="checkbox"
              class="mr-2"
            />
            <span class="text-sm font-medium text-gray-700"
              >説明文も含める</span
            >
          </label>
        </div>

        <!-- 背景画像選択 -->
        <div v-if="scrapeData.images.length > 0">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            背景画像
          </label>
          <div class="space-y-2">
            <label class="flex items-center">
              <input
                v-model="form.backgroundSource"
                type="radio"
                value="none"
                class="mr-2"
              />
              <span class="text-sm">背景画像なし（グラデーション）</span>
            </label>
            <label class="flex items-center">
              <input
                v-model="form.backgroundSource"
                type="radio"
                value="first"
                class="mr-2"
              />
              <span class="text-sm">最初の画像を使用</span>
            </label>
            <label class="flex items-center">
              <input
                v-model="form.backgroundSource"
                type="radio"
                value="select"
                class="mr-2"
              />
              <span class="text-sm">画像を選択</span>
            </label>
          </div>

          <!-- 画像選択グリッド -->
          <div
            v-if="form.backgroundSource === 'select'"
            class="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4 max-h-60 overflow-y-auto"
          >
            <div
              v-for="(image, index) in scrapeData.images.slice(0, 12)"
              :key="index"
              @click="selectImage(index)"
              :class="[
                'cursor-pointer border-2 rounded-lg p-2 transition-colors',
                form.selectedImageIndex === index
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300',
              ]"
            >
              <img
                :src="image.src"
                :alt="image.alt"
                class="w-full h-20 object-cover rounded"
                @error="handleImageError"
                loading="lazy"
              />
              <p class="text-xs text-gray-600 mt-1 truncate">
                {{ image.alt || "画像" }}
              </p>
            </div>
          </div>
        </div>

        <!-- 詳細設定 -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              幅 (px)
            </label>
            <input
              v-model.number="form.width"
              type="number"
              min="400"
              max="1920"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              :disabled="loading"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              高さ (px)
            </label>
            <input
              v-model.number="form.height"
              type="number"
              min="300"
              max="1080"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              :disabled="loading"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              テキスト色
            </label>
            <input
              v-model="form.textColor"
              type="color"
              class="w-full h-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              :disabled="loading"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              フォントサイズ (px)
            </label>
            <input
              v-model.number="form.fontSize"
              type="number"
              min="16"
              max="80"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              :disabled="loading"
            />
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading || !canGenerate"
          class="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ loading ? "生成中..." : "画像を生成" }}
        </button>
      </form>

      <!-- エラー表示 -->
      <div v-if="error" class="mt-4 bg-red-50 border-l-4 border-red-400 p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg
              class="h-5 w-5 text-red-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fill-rule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clip-rule="evenodd"
              />
            </svg>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">
              エラーが発生しました
            </h3>
            <p class="mt-1 text-sm text-red-700">{{ error }}</p>
          </div>
        </div>
      </div>

      <!-- 生成された画像 -->
      <div v-if="generatedImage && !loading" class="mt-6">
        <h3 class="text-lg font-medium text-gray-800 mb-4">生成された画像</h3>
        <div class="border rounded-lg p-4 bg-gray-50">
          <img
            :src="generatedImage.image"
            :alt="generatedImage.title"
            class="max-w-full h-auto mx-auto rounded shadow-md"
          />
          <div class="mt-4 flex justify-center space-x-4">
            <button
              @click="downloadImage"
              class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              ダウンロード
            </button>
            <button
              @click="clearImage"
              class="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              クリア
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";

interface ScrapeResult {
  title: string;
  description: string;
  headings: string[];
  links: Array<{ text: string; href: string }>;
  images: Array<{ src: string; alt: string }>;
}

interface GeneratedImage {
  success: boolean;
  image: string;
  width: number;
  height: number;
  title: string;
  description?: string;
  hasBackgroundImage: boolean;
}

// Props
const props = defineProps<{
  scrapeData: ScrapeResult | null;
}>();

// リアクティブデータ
const loading = ref(false);
const error = ref("");
const generatedImage = ref<GeneratedImage | null>(null);

const form = ref({
  textSource: "title",
  customText: "",
  includeDescription: true,
  backgroundSource: "first",
  selectedImageIndex: 0,
  width: 800,
  height: 400,
  textColor: "#ffffff",
  fontSize: 36,
});

// 計算プロパティ
const canGenerate = computed(() => {
  if (!props.scrapeData) return false;
  if (form.value.textSource === "custom" && !form.value.customText.trim())
    return false;
  return true;
});

// scrapeDataが変更されたときにselectedImageIndexをリセット
watch(
  () => props.scrapeData,
  (newData) => {
    if (newData && newData.images.length > 0) {
      form.value.selectedImageIndex = 0;
    }
  },
  { immediate: true }
);

// 画像生成
const generateImage = async () => {
  if (!canGenerate.value) return;

  loading.value = true;
  error.value = "";
  generatedImage.value = null;

  try {
    // テキストを決定
    let title = "";
    if (form.value.textSource === "title") {
      title = props.scrapeData!.title;
    } else {
      title = form.value.customText;
    }

    // 背景画像URLを決定
    let imageUrl = "";
    if (
      form.value.backgroundSource === "first" &&
      props.scrapeData!.images.length > 0
    ) {
      const firstImage = props.scrapeData!.images[0];
      imageUrl = firstImage?.src || "";
    } else if (
      form.value.backgroundSource === "select" &&
      props.scrapeData!.images.length > 0
    ) {
      const validIndex = Math.min(
        form.value.selectedImageIndex,
        props.scrapeData!.images.length - 1
      );
      const selectedImage = props.scrapeData!.images[validIndex];
      imageUrl = selectedImage?.src || "";
    }

    const requestData = {
      title,
      description: form.value.includeDescription
        ? props.scrapeData!.description
        : "",
      imageUrl,
      width: form.value.width,
      height: form.value.height,
      textColor: form.value.textColor,
      fontSize: form.value.fontSize,
    };

    const data = await $fetch("/api/generate-from-scrape", {
      method: "POST",
      body: requestData,
      headers: {
        "Content-Type": "application/json",
      },
    });

    generatedImage.value = data as GeneratedImage;
    console.log("Scrape-based image generation successful:", data);
  } catch (err) {
    console.error("Scrape-based image generation error:", err);
    const e = err as any;
    error.value =
      e.data?.message ||
      e.statusMessage ||
      e.message ||
      "スクレイピング結果からの画像生成に失敗しました。";
  } finally {
    loading.value = false;
  }
};

// 画像ダウンロード
const downloadImage = () => {
  if (!generatedImage.value) return;

  const link = document.createElement("a");
  link.href = generatedImage.value.image;
  link.download = `scrape-generated-image-${Date.now()}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// 画像クリア
const clearImage = () => {
  generatedImage.value = null;
  error.value = "";
};

// 画像選択
const selectImage = (index: number) => {
  if (
    props.scrapeData &&
    index >= 0 &&
    index < props.scrapeData.images.length
  ) {
    form.value.selectedImageIndex = index;
  }
};

// 画像読み込みエラーハンドリング
const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement;
  target.style.display = "none";
};
</script>
