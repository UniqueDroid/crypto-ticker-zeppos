// Live crypto prices. The watch asks the Side Service to fetch a JSON
// price feed (CoinGecko, no API key) and return a trimmed list of
// symbol/price pairs. The feed endpoint and which coins to show are
// configured in Settings. Same architecture as the other Side-Service apps.
import * as hmUI from '@zos/ui'
import { DEVICE_WIDTH, DEVICE_HEIGHT } from '../utils/config/device'
import { METHOD_GET_PRICES, ERR_NO_CONFIG, ERR_NETWORK, ERR_TIMEOUT } from '../shared/protocol'

const ERROR_LABELS = {}
ERROR_LABELS[ERR_NO_CONFIG] = 'Configure coins in the companion app'
ERROR_LABELS[ERR_NETWORK] = 'Phone has no network'
ERROR_LABELS[ERR_TIMEOUT] = 'Timed out'

Page({
  state: {},
  build() {
    try { this.buildUi() } catch (e) {
      hmUI.createWidget(hmUI.widget.TEXT, {
        x: 10, y: 10, w: DEVICE_WIDTH - 20, h: DEVICE_HEIGHT - 20,
        color: 0xff5555, text_size: 22, text_style: hmUI.text_style.WRAP,
        text: 'build() error:\n' + (e && (e.stack || e.message) || String(e)),
      })
    }
  },

  buildUi() {
    this.messageBuilder = getApp()._options.globalData.messageBuilder

    hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20, y: 30, w: DEVICE_WIDTH - 40, h: 40,
      color: 0xffffff, text_size: 28, align_h: hmUI.align.CENTER_H, text: 'Crypto',
    })

    this.statusText = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20, y: 85, w: DEVICE_WIDTH - 40, h: 40,
      color: 0xcccccc, text_size: 22, align_h: hmUI.align.CENTER_H, text: 'Tap Refresh.',
    })

    this.priceText = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20, y: 140, w: DEVICE_WIDTH - 40, h: 300,
      color: 0x00e5ff, text_size: 24, text_style: hmUI.text_style.WRAP,
      align_h: hmUI.align.CENTER_H, text: '',
    })

    this.makeButton('Refresh', 440, () => this.refresh())
  },

  makeButton(label, y, onClick) {
    hmUI.createWidget(hmUI.widget.BUTTON, {
      x: (DEVICE_WIDTH - 300) / 2, y, w: 300, h: 60, radius: 12,
      normal_color: 0x3a3a3a, press_color: 0x555555,
      text_size: 26, color: 0xffffff, text: label, click_func: onClick,
    })
  },

  refresh() {
    this.statusText.setProperty(hmUI.prop.TEXT, 'Loading...')
    this.messageBuilder
      .request({ method: METHOD_GET_PRICES })
      .then((res) => this.render(res))
      .catch(() => this.statusText.setProperty(hmUI.prop.TEXT, 'BLE request failed'))
  },

  render(res) {
    if (res.error) { this.statusText.setProperty(hmUI.prop.TEXT, ERROR_LABELS[res.error] || res.error); return }
    const rows = (res.result || [])
    if (!rows.length) { this.statusText.setProperty(hmUI.prop.TEXT, 'No data - check coins'); return }
    const now = new Date()
    const hh = (now.getHours() < 10 ? '0' : '') + now.getHours()
    const mm = (now.getMinutes() < 10 ? '0' : '') + now.getMinutes()
    this.statusText.setProperty(hmUI.prop.TEXT, 'Updated ' + hh + ':' + mm)
    this.priceText.setProperty(
      hmUI.prop.TEXT,
      rows.map((r) => r.symbol.toUpperCase() + '  ' + r.price + (r.change ? '  ' + r.change : '')).join('\n'),
    )
  },
})
