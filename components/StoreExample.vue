<template>
  <div class="p-4 border rounded-lg bg-gray-50">
    <h3 class="text-lg font-semibold mb-4">Pinia Store Example</h3>

    <!-- URL Input -->
    <div class="mb-4">
      <input
        v-model="newUrl"
        type="url"
        placeholder="Enter URL (e.g., https://example.com)"
        class="w-full p-2 border rounded"
        @keyup.enter="addUrl"
      >
      <button
        @click="addUrl"
        class="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        :disabled="!newUrl.trim()"
      >
        Add URL
      </button>
    </div>

    <!-- URL List -->
    <div class="mb-4">
      <h4 class="font-medium mb-2">URLs ({{ urlCount }}):</h4>
      <div v-if="state.inputUrls.length === 0" class="text-gray-500">
        No URLs added yet
      </div>
      <div v-else class="space-y-2">
        <div
          v-for="(url, index) in state.inputUrls"
          :key="index"
          class="flex items-center justify-between p-2 bg-white rounded border"
        >
          <span :class="{ 'text-red-500': !isValidUrl(url), 'text-green-600': isValidUrl(url) }">
            {{ url }}
          </span>
          <button
            @click="removeUrl(index)"
            class="px-2 py-1 text-red-500 hover:bg-red-50 rounded"
          >
            Remove
          </button>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 gap-4 mb-4">
      <div class="p-3 bg-green-100 rounded">
        <div class="text-sm text-green-600">Valid URLs</div>
        <div class="text-xl font-bold text-green-800">{{ validUrls.length }}</div>
      </div>
      <div class="p-3 bg-red-100 rounded">
        <div class="text-sm text-red-600">Invalid URLs</div>
        <div class="text-xl font-bold text-red-800">{{ invalidUrls.length }}</div>
      </div>
    </div>

    <!-- Selected Content Stats -->
    <div class="grid grid-cols-2 gap-4 mb-4">
      <div class="p-3 bg-blue-100 rounded">
        <div class="text-sm text-blue-600">Selected Texts</div>
        <div class="text-xl font-bold text-blue-800">{{ selectedTextCount }}</div>
      </div>
      <div class="p-3 bg-purple-100 rounded">
        <div class="text-sm text-purple-600">Selected Images</div>
        <div class="text-xl font-bold text-purple-800">{{ selectedImageCount }}</div>
      </div>
    </div>

    <!-- Actions -->
    <div class="flex gap-2">
      <button
        @click="clearUrls"
        class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        :disabled="state.inputUrls.length === 0"
      >
        Clear All URLs
      </button>
      <button
        @click="addSampleContent"
        class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
      >
        Add Sample Content
      </button>
      <button
        @click="clearSelectedContent"
        class="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
        :disabled="!hasSelectedContent"
      >
        Clear Selected Content
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useScrape } from '~/composables/useScrape'
import { isValidUrl } from '~/utils/scrape'

// Use the scrape composable
const {
  state,
  urlCount,
  validUrls,
  invalidUrls,
  selectedTextCount,
  selectedImageCount,
  hasSelectedContent,
  urls,
  selection
} = useScrape()

// Local reactive state
const newUrl = ref('')

// Methods
const addUrl = () => {
  if (newUrl.value.trim()) {
    urls.add(newUrl.value.trim())
    newUrl.value = ''
  }
}

const removeUrl = (index: number) => {
  urls.remove(index)
}

const clearUrls = () => {
  urls.clear()
}

const clearSelectedContent = () => {
  selection.clear()
}

const addSampleContent = () => {
  // Add some sample selected content for demonstration
  selection.selectText(
    'sample_text_1',
    'https://example.com',
    'This is a sample title text',
    'title',
    1
  )

  selection.selectText(
    'sample_text_2',
    'https://example.com',
    'This is a sample description text that is longer and provides more context about the content.',
    'description',
    2
  )

  selection.selectImage(
    'sample_image_1',
    'https://example.com',
    'https://via.placeholder.com/300x200',
    'Sample placeholder image',
    'background'
  )
}
</script>
