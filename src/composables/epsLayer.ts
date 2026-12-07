import {computed, ref, watch} from "vue";
import TileLayer from "ol/layer/Tile";
import TileWMS from "ol/source/TileWMS";
import {agMap} from "./basemap.ts";

/**
 * Eichenprozessionsspinner (EPS) Frühwarnsystem „PHENTHAUproc“ des Deutschen Wetterdienstes.
 * Doku: https://www.dwd.de/DE/fachnutzer/landwirtschaft/dokumentationen/allgemein/eichenprozessionsspinner_doku.html
 * Viewer: https://www.dwd.de/DE/fachnutzer/landwirtschaft/appl/eichenprozessionsspinner_view/_node.html
 */
const EPS_WMS_URL = 'https://cdc.dwd.de/geoserver/CDC-PHENO/wms'
const EPS_MIN_DATE = '2011-01-01'
const EPS_FORECAST_DAYS = 6

export interface EpsProduct {
    key: string
    label: string
    wmsName: string
    style: string
    event: string  // DIM_EVENT des WMS
}

// Parameter wie im offiziellen DWD-Viewer
export const epsProducts: EpsProduct[] = [
    {
        key: 'stages',
        label: 'Entwicklungsstadien',
        wmsName: 'GRD_DEU_P1D_STAGES_THAUPROC',
        style: 'stages.thaumetopoea_processionea',
        event: '205',
    },
    {
        key: 'regulation',
        label: 'Regulierungsmöglichkeiten',
        wmsName: 'GRD_DEU_P1D_REGULATION_THAUPROC',
        style: 'regulation.thaumetopoea_processionea',
        event: '211',
    },
]

function isoDate(d: Date): string {
    return d.toISOString().slice(0, 10)
}

function addDays(date: string, days: number): string {
    const d = new Date(date + 'T00:00:00Z')
    d.setUTCDate(d.getUTCDate() + days)
    return isoDate(d)
}

const today = isoDate(new Date())

export const epsEnabled = ref(false)
export const epsProductKey = ref(epsProducts[0].key)
export const epsDate = ref(today)
export const epsOpacity = ref(0.7)
export const epsMinDate = EPS_MIN_DATE
// Wird nach dem Laden der Capabilities auf das tatsächliche Ende der Vorhersage gesetzt
export const epsMaxDate = ref(addDays(today, EPS_FORECAST_DAYS))

const epsProduct = computed(() => epsProducts.find(p => p.key === epsProductKey.value) ?? epsProducts[0])

export const epsLegendUrl = computed(() => {
    const p = epsProduct.value
    const params = new URLSearchParams({
        SERVICE: 'WMS',
        VERSION: '1.3.0',
        REQUEST: 'GetLegendGraphic',
        FORMAT: 'image/png',
        LAYER: p.wmsName,
        STYLE: p.style,
    })
    return `${EPS_WMS_URL}?${params.toString()}`
})

function layerParams(): Record<string, string | boolean> {
    const p = epsProduct.value
    return {
        LAYERS: p.wmsName,
        STYLES: p.style,
        TIME: `${epsDate.value}T00:00:00Z`,
        TRANSPARENT: true,
        DIM_EVENT: p.event,
    }
}

export const epsWmsLayer = new TileLayer({
    source: new TileWMS({
        url: EPS_WMS_URL,
        params: layerParams(),
        serverType: 'geoserver',
        crossOrigin: 'anonymous',
        attributions: '© <a href="https://www.dwd.de/DE/fachnutzer/landwirtschaft/appl/eichenprozessionsspinner_view/_node.html" target="_blank">Deutscher Wetterdienst</a> (PHENTHAUproc)',
    }),
    opacity: epsOpacity.value,
})

let capabilitiesLoaded = false

// Ende der verfügbaren Zeitreihe (inkl. Vorhersage) aus den WMS-Capabilities lesen
async function loadTimeExtent() {
    if (capabilitiesLoaded) return
    capabilitiesLoaded = true
    try {
        const url = `${EPS_WMS_URL}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities`
        const xml = await (await fetch(url)).text()
        const doc = new DOMParser().parseFromString(xml, 'text/xml')
        const dims = Array.from(doc.getElementsByTagName('Dimension'))
            .filter(d => d.getAttribute('name') === 'time')
        const ends = dims
            .map(d => d.textContent?.split('/')[1]?.slice(0, 10))
            .filter((e): e is string => !!e)
            .sort()
        if (ends.length > 0) {
            epsMaxDate.value = ends[0]
            if (epsDate.value > epsMaxDate.value) epsDate.value = epsMaxDate.value
        }
    } catch (e) {
        console.warn('EPS: Capabilities konnten nicht geladen werden', e)
    }
}

watch([epsProductKey, epsDate], () => {
    epsWmsLayer.getSource()?.updateParams(layerParams())
})

watch(epsOpacity, (val) => epsWmsLayer.setOpacity(val))

watch(epsEnabled, (enabled) => {
    const onMap = agMap.getLayers().getArray().includes(epsWmsLayer)
    if (enabled && !onMap) {
        agMap.addLayer(epsWmsLayer)
        void loadTimeExtent()
    } else if (!enabled && onMap) {
        agMap.removeLayer(epsWmsLayer)
    }
})
