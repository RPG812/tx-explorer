<template>
    <div>
        <div class="text-button" @click="toggle">Add wallets</div>
        <div v-if="active" class="container">
            <div class="data">
                <div id="addWallets">
                    <table>
                        <tbody>
                        <tr>
                            <td>
                                <div>
                                    <p>
                                        <button @click="close">Close</button>
                                        <button @click="removeAllWallets">Clear all</button>
                                    </p>
                                </div>
                            </td>
                        </tr>
                        <tr>
                          <td>
                            <input id="ether" v-model="protocols" type="checkbox" value="ether">
                            <label for="ether">Ether</label>
                            <input id="scroll" v-model="protocols" type="checkbox" value="scroll">
                            <label for="scroll">Scroll</label>
                            <input id="base" v-model="protocols" type="checkbox" value="base">
                            <label for="base">Base</label>
                            <input id="linea" v-model="protocols" type="checkbox" value="linea">
                            <label for="linea">Linea</label>
                            <input id="zkEra" v-model="protocols" type="checkbox" value="zkEra">
                            <label for="zkEra">zkSync Era</label>
                            <input id="'zkLite'" v-model="protocols" type="checkbox" value="zkLite">
                            <label for="'zkLite'">zkSync Lite</label>
                          </td>
                        </tr>
                        <tr>
                            <td>
                                <p>
                                    <button @click="addWallet">Add Wallet</button>
                                    <input v-model.trim="newWallet"
                                           placeholder="Кошельки можно вводить через запятую"
                                           class="input-mw500">
                                </p>
                            </td>
                        </tr>
                        </tbody>
                    </table>
                    <div class="wallets-container">
                        <table class="mt-1">
                            <tbody>
                            <tr v-for="(wallet, index) in wallets" :key="wallet">
                                <td class="font-15">{{ index + 1 }}</td>
                                <td>
                                    <button @click="removeWallet(index)">Delete</button>
                                </td>
                                <td>
                                    <div class="wallet">
                                        {{ wallet }}
                                    </div>
                                </td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
  data: () => ({
    wallets: [],
    protocols: [],

    newWallet: null,
    active: false,
    allProtocols: [
      'ether',
      'scroll',
      'linea',
      'base',
      'zkEra',
      'zkLite'
    ]
  }),

  watch: {
    wallets () {
      this.saveWallets()
    },

    protocols () {
      this.saveProtocols()
    }
  },

  created () {
    this.protocols = this.allProtocols

    const str = localStorage.getItem('wallets')

    if (str) {
      try {
        this.wallets = JSON.parse(str)
      } catch (e) {
        console.error(e)
      }
    }

    const protocolsStr = localStorage.getItem('protocols')

    if (protocolsStr) {
      try {
        this.protocols = JSON.parse(protocolsStr)
      } catch (e) {
        console.error(e)
      }
    }

    window.addEventListener('keyup', this.keyUpHandler)
    this.$emit('wallets', this.wallets)
    this.$emit('protocols', this.protocols)
  },

  methods: {
    addWallet () {
      if (this.newWallet) {
        const addresses = this.newWallet.split(',')

        if (addresses.length > 0) {
          for (const address of addresses) {
            address.trim()

            if (!this.wallets.includes(address)) {
              this.wallets.push(address)
            }
          }

          this.newWallet = ''
          this.saveWallets()
        }
      }
    },

    removeWallet (x) {
      this.wallets.splice(x, 1)
      this.saveWallets()
    },

    removeAllWallets () {
      this.wallets = []
      this.saveWallets()
    },

    saveWallets () {
      localStorage.setItem('wallets', JSON.stringify(this.wallets))
      this.$emit('wallets', this.wallets)
    },

    saveProtocols () {
      localStorage.setItem('protocols', JSON.stringify(this.protocols))
      this.$emit('protocols', this.protocols)
    },

    keyUpHandler (e) {
      if (this.active && e.code === 'Escape') {
        this.close()
      }

      if (this.active && e.code === 'Enter') {
        this.addWallet()
      }
    },

    toggle () {
      if (this.active) {
        this.close()
      } else {
        this.active = true
      }
    },

    close () {
      if (this.active) {
        this.saveWallets()
        this.active = false
      }
    }
  }
}
</script>
<style scoped>
label {
    font-size: 16px;
}

</style>
