import { MessageBuilder } from '../shared/message-side'
import { METHOD_GET_PRICES, ERR_NO_CONFIG, ERR_NETWORK, ERR_TIMEOUT } from '../shared/protocol'
import { getPrices } from './ticker-backend'

const messageBuilder = new MessageBuilder()

AppSideService({
  onInit() {
    messageBuilder.listen(() => {})
    messageBuilder.on('request', (ctx) => {
      const payload = messageBuilder.buf2Json(ctx.request.payload)
      if (payload.method === METHOD_GET_PRICES) return handlePrices(ctx)
    })
  },
  onRun() {},
  onDestroy() {},
})

async function handlePrices(ctx) {
  const { error, data } = await getPrices()
  if (error) return ctx.response({ data: { error } })
  ctx.response({ data: { result: data } })
}
