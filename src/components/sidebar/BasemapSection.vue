<template>
  <SidebarSection 
    title="Basis-Karte" 
    help-text="Wählen Sie hier die Grundkarte aus (OpenStreetMap oder Satellit), blenden Sie Zusatzebenen (DIPUL, GeoBW, Eichenprozessionsspinner) ein und passen Sie deren Transparenz an."
  >
      <div class="mb-2">
        <label class="block font-semibold mb-2">Karte wählen:
          <select v-model="selectedBasemap" class="w-full p-1 border rounded" @change="changeBasemap">
            <option v-for="b in availableBasemaps" :key="b.name" :value="b.name">{{ b.label }}</option>
          </select>
        </label>
      </div>
      <div>
        <label class="block">Transparenz:</label>
        <input
            v-model.number="baseOpacity"
            class="w-full"
            max="1"
            min="0"
            step="0.01"
            type="range"
        />
      </div>

      <div class="space-y-2">
        <button
            class="flex items-center w-full py-1 focus:outline-none select-none group"
            type="button"
            @click="dipulLayerUI = !dipulLayerUI"
        >
          <svg :class="['w-4 h-4 mr-1 transition-transform', dipulLayerUI ? 'rotate-90' : '']"
                stroke="currentColor" viewBox="0 0 24 24">
            <path d="M9 5l7 7-7 7" stroke-width="2"/>
          </svg>
          <span class="font-semibold">DIPUL</span>
        </button>
      </div>
      <div v-show="dipulLayerUI" class="pl-3 pr-2">
        <label class="block">Transparenz:</label>
        <input
            v-model.number="dipulOpacity"
            class="w-full"
            max="1"
            min="0"
            step="0.01"
            type="range"
        />
        <ul>
          <li v-for="(group, _) in dipulLayerGroups" :key="group.name" class="">
            <button
                class="flex items-center w-full py-1 focus:outline-none select-none group"
                type="button"
                @click="group.expanded = !group.expanded"
            >
              <svg :class="['w-4 h-4 mr-1 transition-transform', group.expanded ? 'rotate-90' : '']"
                    stroke="currentColor" viewBox="0 0 24 24">
                <path d="M9 5l7 7-7 7" stroke-width="2"/>
              </svg>
              <span :class="['w-3 h-3 rounded-full mr-2', group.icon]"></span>
              <span class="font-semibold">{{ group.name }}</span>
            </button>
            <ul v-show="group.expanded" class="pl-7 mt-1 space-y-1">
              <li v-for="layer in group.layers" :key="layer.wmsName" class="flex items-center">
                <input
                    v-model="layer.checked"
                    class="form-checkbox accent-blue-500"
                    type="checkbox"
                    @change="toggleLayer(layer)"
                />
                <span :class="['w-3 h-3 rounded-full mx-2', layer.color]"></span>
                <span>{{ layer.name }}</span>
              </li>
            </ul>
          </li>
        </ul>
      </div>

      <div class="space-y-2">
        <button
            class="flex items-center w-full py-1 focus:outline-none select-none group"
            type="button"
            @click="geoBWLayerUI = !geoBWLayerUI"
        >
          <svg :class="['w-4 h-4 mr-1 transition-transform', geoBWLayerUI ? 'rotate-90' : '']"
                stroke="currentColor" viewBox="0 0 24 24">
            <path d="M9 5l7 7-7 7" stroke-width="2"/>
          </svg>
          <span class="font-semibold">GeoBW</span>
        </button>
      </div>
      <div v-show="geoBWLayerUI" class="pl-3 pr-2">
        <div>
          <label class="block">Transparenz:</label>
          <input
              v-model.number="geobwOpacity"
              class="w-full"
              max="1"
              min="0"
              step="0.01"
              type="range"
          />
        </div>
        <ul>
          <li v-for="(group, _) in geoBWLayerGroups" :key="group.name" class="">
            <button
                class="flex items-center w-full py-1 focus:outline-none select-none group"
                type="button"
                @click="group.expanded = !group.expanded"
            >
              <svg :class="['w-4 h-4 mr-1 transition-transform', group.expanded ? 'rotate-90' : '']"
                    stroke="currentColor" viewBox="0 0 24 24">
                <path d="M9 5l7 7-7 7" stroke-width="2"/>
              </svg>
              <span :class="['w-3 h-3 rounded-full mr-2', group.icon]"></span>
              <span class="font-semibold">{{ group.name }}</span>
            </button>
            <ul v-show="group.expanded" class="pl-7 space-y-1">
              <li v-for="layer in group.layers" :key="layer.wmsName" class="flex items-center">
                <input
                    v-model="layer.checked"
                    class="form-checkbox accent-blue-500"
                    type="checkbox"
                    @change="toggleGeoBWLayer(layer)"
                />
                <span :class="['w-3 h-3 rounded-full mx-2', layer.color]"></span>
                <span>{{ layer.name }}</span>
              </li>
            </ul>
          </li>
        </ul>
      </div>
      <div class="space-y-2">
        <button
            class="flex items-center w-full py-1 focus:outline-none select-none group"
            type="button"
            @click="epsLayerUI = !epsLayerUI"
        >
          <svg :class="['w-4 h-4 mr-1 transition-transform', epsLayerUI ? 'rotate-90' : '']"
                stroke="currentColor" viewBox="0 0 24 24">
            <path d="M9 5l7 7-7 7" stroke-width="2"/>
          </svg>
          <span class="font-semibold">Eichenprozessionsspinner (DWD)</span>
        </button>
      </div>
      <div v-show="epsLayerUI" class="pl-3 pr-2 space-y-2">
        <label class="flex items-center">
          <input v-model="epsEnabled" class="form-checkbox accent-blue-500 mr-2" type="checkbox" />
          <span>EPS-Layer anzeigen</span>
        </label>
        <div class="space-y-1">
          <label v-for="p in epsProducts" :key="p.key" class="flex items-center">
            <input v-model="epsProductKey" :value="p.key" class="accent-blue-500 mr-2" name="eps-product" type="radio" />
            <span>{{ p.label }}</span>
          </label>
        </div>
        <label class="block">Datum:
          <input
              v-model="epsDate"
              :max="epsMaxDate"
              :min="epsMinDate"
              class="w-full p-1 border rounded"
              type="date"
          />
        </label>
        <div>
          <label class="block">Transparenz:</label>
          <input
              v-model.number="epsOpacity"
              class="w-full"
              max="1"
              min="0"
              step="0.01"
              type="range"
          />
        </div>
        <img v-if="epsEnabled" :src="epsLegendUrl" alt="Legende EPS" class="max-w-full" />
        <p class="text-xs text-gray-500">
          Modell „PHENTHAUproc“ des DWD, Vorhersage bis {{ epsMaxDate }}. Außerhalb der Saison (ca. Okt.–März) ist die Karte leer.
          <a class="underline" href="https://www.dwd.de/DE/fachnutzer/landwirtschaft/dokumentationen/allgemein/eichenprozessionsspinner_doku.html" target="_blank" rel="noopener">Dokumentation</a>
        </p>
      </div>
  </SidebarSection>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { basemapList, baseOpacity, changeBasemap, selectedBasemap } from "../../composables/basemap.ts"
import { dipulLayerGroups, dipulLayerUI, dipulOpacity, toggleLayer } from "../../composables/dipulLayers.ts"
import { geoBWLayerGroups, geobwOpacity, toggleGeoBWLayer } from "../../composables/geoBWLayer.ts"
import { epsDate, epsEnabled, epsLegendUrl, epsMaxDate, epsMinDate, epsOpacity, epsProductKey, epsProducts } from "../../composables/epsLayer.ts"
import SidebarSection from "./SidebarSection.vue"
import { IS_PREMIUM } from "../../config/api"

const geoBWLayerUI = ref(false)
const epsLayerUI = ref(false)

// Filter basemap list based on premium access
const availableBasemaps = computed(() => {
  return basemapList.filter(basemap => {
    if (!basemap.premium) {
      return true
    }
    return IS_PREMIUM
  })
})
</script>