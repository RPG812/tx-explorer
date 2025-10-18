<template>
    <div class="app">
        <div class="buttons">
            <div>
                <add-wallets @wallets="onWallets"
                             @protocols="onProtocols"
                             @openLink="openLink"/>
            </div>
            <div class="text-button" @click="getData">Get data</div>
            <div class="text-button" @click="saveCsv">Save to CSV</div>
            <div>
                <add-keys @apiKeys="onApiKeys"
                          @openLink="openLink"/>
            </div>
            <div v-if="loading" class="font-15">Loading...</div>
        </div>
        <div>
            <table class="results-table">
                <thead>
                <tr>
                  <th style="width: 2em;">№</th>
                  <th style="width: 3em; cursor: pointer;" @click="sortByField('protocol')">BC</th>
                  <th style="width: 7em; cursor: pointer;" @click="sortByField('value')">Value</th>
                  <th style="width: 6em">Fee</th>
                  <th style="width: 7em; cursor: pointer;" @click="sortByField('ts')">Age</th>
                  <th style="width: 5em">Method</th>
                  <th style="width: 25em">Tx hash</th>
                  <th style="width: 3em">Route</th>
                  <th style="width: 19em">From</th>
                  <th style="width: 19em">To</th>
                </tr>
                </thead>
                <tbody>
                <tr v-for="(tx, index) of txsSorted" :key="tx.hash">
                    <td>{{ index + 1 }}</td>
                    <td>{{ tx.protocol }}</td>
                    <td>{{ tx.value }}</td>
                    <td>{{ tx.fee }}</td>
                    <td>{{ tx.age }}</td>
                    <td>{{ tx.method }}</td>
                    <td>{{ tx.hash }}</td>
                    <td style="text-align: center">{{ tx.route }}</td>
                    <td>{{ tx.from }}</td>
                    <td>{{ tx.to }}</td>
                </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script>
import './styles.css'
import { ipcRenderer } from 'electron'
import addWallets from './add-wallets.vue'
import addKeys from './add-keys.vue'
import { API_PATHS } from './constants.mjs'

export default {
  components: { addWallets, addKeys },

  data: () => ({
    txs: [],
    loading: false,
    wallets: [],
    protocols: [],
    apiKeys: {},
    zkLiteTokensData: []
  }),

  computed: {
    txsSorted () {
      return Object.values(this.txs).sort((a, b) => b.address - a.address)
    }
  },

  created () {
    this.handleOnExit()
    this.getZkLiteTokensData()
  },

  methods: {
    onApiKeys (apiKeys) {
      this.apiKeys = apiKeys
    },

    onWallets (wallets) {
      this.wallets = wallets
    },

    onProtocols (protocols) {
      this.protocols = protocols
    },

    handleOnExit () {
      ipcRenderer.on('exit', () => this.exit())
    },

    sortByField (fieldName) {
      this.txs.sort((a, b) => a[fieldName] < b[fieldName] ? 1 : -1)
    },

    /**
     * @returns {Promise<void>}
     */
    async getZkLiteTokensData () {
      await this.delay(500)

      if (this.protocols.includes('zkLite')) {
        const query = {
          from: 0,
          limit: 100,
          direction: 'newer'
        }
        const tokensUrl = `${API_PATHS.zkLite}/tokens`
        const url = this.getUrl(query, tokensUrl)
        const data = await (await fetch(url)).json()

        if (data && data.result && Array.isArray(data.result.list)) {
          const list = data.result.list
          const lastId = list[list.length - 1].id

          query.from = parseInt(lastId) + 1

          const newUrl = this.getUrl(query, tokensUrl)
          const newData = await (await fetch(newUrl)).json()

          if (newData && newData.result && Array.isArray(newData.result.list)) {
            const newList = newData.result.list

            this.zkLiteTokensData = [...list, ...newList]
          }
        }
      }
    },

    /**
     * @returns {Promise<void>}
     */
    async getData () {
      this.txs = []

      if (this.loading) {
        return
      }

      this.loading = true

      const requests = []

      for (const protocol of this.protocols) {
        const apiKey = this.apiKeys[protocol] || ''

        requests.push(this.protocolRequests(protocol, apiKey))
      }

      await Promise.all(requests)

      this.loading = false
    },

    /**
     * @param {string} protocol
     * @param {string} apiKey
     * @returns {Promise<void>}
     */
    async protocolRequests (protocol, apiKey) {
      // без API-ключа делаем задержку между запросами побольше
      const delay = apiKey || protocol === 'zkLite' || protocol === 'zkEra' ? 200 : 5000

      for (let i = 0; i < this.wallets.length; i++) {
        const address = this.wallets[i]

        console.log(`Loading ${protocol}: ${address}. Delay ${delay / 1000}s.`)

        if (i > 0) {
          await this.delay(delay)
        }

        if (protocol === 'zkLite') {
          await this.zkLiteRequest({ protocol, address })
        } else {
          await this.addressRequest({ protocol, address, apiKey })
        }
      }

      console.log(`${protocol} loading complete`)
    },

    /**
     * @param {object} options
     * @param {string} options.protocol
     * @param {string} options.address
     * @param {string} [options.from]
     * @returns {Promise<void>}
     */
    async zkLiteRequest ({ protocol, address, from = 'latest' }) {
      const query = {
        from,
        limit: 100,
        direction: 'older'
      }
      const url = this.getUrl(query, `${API_PATHS[protocol]}/accounts/${address}/transactions`)

      try {
        const data = await (await fetch(url)).json()

        if (data && data.result) {
          const txs = data.result.list

          if (Array.isArray(txs) && txs.length > 0) {
            this.parseZkLiteTxData({ txs, protocol, address, from })

            if (txs.length === 100) {
              const lastHash = txs[txs.length - 1].txHash

              if (lastHash) {
                console.log(`Loading ${protocol} next page data for ${address}. Delay 1s.`)

                await this.delay(1000)
                await this.zkLiteRequest({ protocol, address, from: lastHash })
              }
            }
          }
        }
      } catch (e) {
        console.error(`Get ${protocol} tx data failed for wallet: ${address}, error message:`, e.message)
      }
    },

    /**
     * @param {object} options
     * @param {string} options.protocol
     * @param {string} options.address
     * @param {string} options.apiKey
     * @param {number} [options.page]
     * @returns {Promise<void>}
     */
    async addressRequest ({ protocol, address, apiKey, page = 1 }) {
      const offset = protocol === 'zkEra' ? 100 : 10000
      const query = {
        module: 'account',
        action: 'txlist',
        address,
        page,
        offset
      }

      if (apiKey) {
        query.apiKey = apiKey
      }

      const url = this.getUrl(query, API_PATHS[protocol])

      try {
        const data = await (await fetch(url)).json()

        if (data) {
          const txs = data.result

          if (Array.isArray(txs) && txs.length > 0) {
            this.parseTxData({ txs, protocol, address })

            if (txs.length === offset) {
              console.log(`Loading ${protocol} next page data for ${address}. Delay 1s.`)

              await this.delay(1000)
              await this.addressRequest({
                protocol,
                address,
                apiKey,
                page: page + 1
              })
            }
          }
        }
      } catch (e) {
        console.error(`Get ${protocol} tx data failed for wallet: ${address}, error message:`, e.message)
      }
    },

    /**
     * @param {object} options
     * @param {object} options.txs
     * @param {string} options.protocol
     * @param {string} options.address
     */
    parseTxData ({ txs, protocol, address }) {
      for (const txData of txs) {
        const ts = parseInt(txData.timeStamp)
        const gasPrice = parseInt(txData.gasPrice)
        const gasUsed = parseInt(txData.gasUsed)
        const functionName = txData.functionName.split(/[(_]/)[0]
        const age = this.getAge(ts)
        const from = txData.from
        const to = txData.to
        const route = address.toLowerCase() !== to.toLowerCase()
          ? address.toLowerCase() === from.toLowerCase() ? 'OUT' : ''
          : 'IN'

        const method = functionName === ''
          ? txData.methodId === '0x'
            ? 'transfer'
            : txData.methodId
          : functionName

        this.txs.push({
          ts,
          protocol,
          method,
          value: this.round(parseInt(txData.value) / 1e18, 10),
          fee: this.round(gasPrice * gasUsed / 1e18, 10),
          age,
          hash: txData.hash,
          from,
          route,
          to
        })
      }
    },

    /**
     * @param {object} options
     * @param {object} options.txs
     * @param {string} options.protocol
     * @param {string} options.address
     * @param {string} options.from
     */
    parseZkLiteTxData ({ txs, protocol, address, from }) {
      for (const txData of txs) {
        const hash = txData.txHash

        if (hash === from) {
          continue
        }

        const op = txData.op

        if (op) {
          const method = op.type
          const ts = new Date(txData.createdAt).getTime()
          const age = this.getAge(Math.floor(ts / 1000))
          const tokenId = op.tokenId || parseInt(op.tokenId) === 0
            ? op.tokenId
            : op.token || parseInt(op.token) === 0
              ? op.token
              : ''
          const feeTokenId = op.feeToken || parseInt(op.feeToken) === 0 ? op.feeToken : tokenId
          const fee = op.fee && op.fee !== '0' ? this.getZkLiteValue(op.fee, feeTokenId) : 0

          const tx = {
            ts,
            protocol,
            method,
            hash,
            age,
            fee
          }

          if (method === 'Swap') {
            const [order1, order2] = op.orders
            const value1 = order1 ? this.getZkLiteValue(order1.amount, order1.tokenSell) : ''
            const value2 = order2 ? this.getZkLiteValue(order2.amount, order2.tokenSell) : ''

            tx.value = `${value1} -> ${value2}`
            tx.from = order1 ? order1.recipient : ''
            tx.to = order2 ? order2.recipient : ''
          } else {
            tx.value = op.amount && typeof tokenId === 'number' ? this.getZkLiteValue(op.amount, tokenId) : 0
            tx.from = op.from ? op.from : op.creatorAddress ? op.creatorAddress : op.account ? op.account : ''
            tx.to = op.to ? op.to : op.recipient ? op.recipient : op.account ? op.account : ''
          }

          tx.route = address.toLowerCase() !== tx.to.toLowerCase()
            ? address.toLowerCase() === tx.from.toLowerCase() ? 'OUT' : ''
            : 'IN'
          this.txs.push(tx)
        }
      }
    },

    /**
     * @param {string} valueStr
     * @param {number} id
     * @returns {string}
     */
    getZkLiteValue (valueStr, id) {
      if (id > 200) { // if id > 200 it's NFT
        return `${valueStr}NFT-${id}`
      } else {
        const tokenObj = this.zkLiteTokensData.find(item => item.id === id)

        if (tokenObj) {
          const token = tokenObj.symbol
          const decimals = tokenObj.decimals
          const feeAmount = this.round(parseInt(valueStr) / parseFloat(`1e${decimals}`), 10)

          return `${feeAmount} ${token}`
        } else {
          return '0'
        }
      }
    },

    /**
     * @param {number} ts
     * @returns {string}
     */
    getAge (ts) {
      let age = ''
      const t = Date.now() - ts * 1000
      const d = Math.floor(t / (1000 * 60 * 60 * 24))
      const h = Math.floor((t / (1000 * 60 * 60)) % 24)
      const m = Math.floor((t / (1000 * 60)) % 60)
      const s = Math.floor((t / 1000) % 60)

      age += d ? `${d}d ` : ''
      age += h ? `${h}h ` : ''
      age += m ? `${m}m ` : ''
      age += s ? `${s}s` : ''

      return age
    },

    saveCsv () {
      const csv = []
      let i = 0

      csv.push([
        '№',
        'BC',
        'value',
        'fee',
        'age',
        'method',
        'hash',
        'route',
        'from',
        'to'
      ])

      if (this.txs.length > 0) {
        for (const tx of this.txs) {
          csv.push([
            i++,
            tx.protocol,
            tx.value,
            tx.fee,
            tx.age,
            tx.method,
            tx.hash,
            tx.route,
            tx.from,
            tx.to
          ])
        }

        this.saveFile(`txs.csv`, csv.join('\r\n'))
      }
    },

    /**
     *
     * @param {string} filename
     * @param {string} text
     */
    saveFile (filename, text) {
      const blob = new Blob([text], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = window.URL.createObjectURL(blob)

      link.setAttribute('href', url)
      link.setAttribute('download', filename)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    },

    /**
     * @param {object} query
     * @param {string} url
     * @returns {string}
     */
    getUrl (query, url) {
      const path = Object.entries(query)
        .map(([key, value]) => `${key}=${value}`)
        .join('&')

      return `${url}?${path}`
    },

    /**
     * @param {number} amount
     * @param {number} decimal
     * @returns {string}
     */
    round (amount, decimal) {
      const factor = 10 ** decimal

      return (Math.round(amount * factor) / factor)
        .toFixed(decimal)
        .replace(/\.?0+$/, '')
    },

    delay (timeout) {
      return new Promise(resolve => setTimeout(resolve, timeout))
    },

    async openLink (url) {
      if (typeof process !== 'undefined' ? process.versions.electron : '') {
        const electron = await import('electron')

        await electron.shell.openExternal(url)
      } else {
        window.open(url, '_blank').focus()
      }
    },

    async exit () {
      try {
        console.log('exit')
      } catch (e) {
        console.error(e)
      }

      await ipcRenderer.invoke('exit')
    }
  }
}
</script>

<style scoped>
table {
    table-layout: fixed;
    border-collapse: collapse;
    width: 100%;
}

thead {
    font-weight: 600;
}

td {
    padding: 4px;
    overflow-x: auto;
    white-space: nowrap;
    /*text-overflow: ellipsis;*/
}
</style>
