<template>
  <div>
    <div class="text-button" @click="toggle">Add api keys</div>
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
                  </p>
                </div>
              </td>
            </tr>
            </tbody>
          </table>
          <div class="wallets-container">
            <table class="mt-1">
              <tbody style="font-size: 18px;">
              <tr>
                <td>
                  <span>Ether:</span>
                </td>
                <td>
                  <input v-model.trim="apiKeys.ether">
                  <button @click="addKey('ether')">Save key</button>
                  <button @click="$emit('openLink', 'https://etherscan.io/myapikey')">Create key</button>
                </td>
                <td>
                  <button v-if="apiKeys.ether" @click="removeKey('ether')">Delete</button>
                </td>
              </tr>
              <tr>
                <td>
                  <span>Scroll:</span>
                </td>
                <td>
                  <input v-model.trim="apiKeys.scroll">
                  <button @click="addKey('scroll')">Save key</button>
                  <button @click="$emit('openLink', 'https://scrollscan.com/myapikey')">Create key</button>
                </td>
                <td>
                  <button v-if="apiKeys.scroll" @click="removeKey('scroll')">Delete</button>
                </td>
              </tr>
              <tr>
                <td>
                  <span>Base:</span>
                </td>
                <td>
                  <input v-model.trim="apiKeys.base" class="input-mw500">
                  <button @click="addKey('base')">Save key</button>
                  <button @click="$emit('openLink', 'https://basescan.org/myapikey')">Create key</button>
                </td>
                <td>
                  <button v-if="apiKeys.base" @click="removeKey('base')">Delete</button>
                </td>
              </tr>
              <tr>
                <td>
                  <span>Linea:</span>
                </td>
                <td>
                  <input v-model.trim="apiKeys.linea" class="input-mw500">
                  <button @click="addKey('linea')">Save key</button>
                  <button @click="$emit('openLink', 'https://lineascan.build/myapikey')">Create key</button>
                </td>
                <td>
                  <button v-if="apiKeys.linea" @click="removeKey('linea')">Delete</button>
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
    apiKeys: {
      ether: '',
      scroll: '',
      base: '',
      linea: '',
      zkEra: '',
      zkLite: ''
    },
    active: false
  }),

  created () {
    const str = localStorage.getItem('apiKeys')

    if (str) {
      try {
        const apiKeys = JSON.parse(str)

        for (const [protocol, apiKey] of Object.entries(apiKeys)) {
          if (protocol in this.apiKeys) {
            this.apiKeys[protocol] = apiKey
          }
        }
      } catch (e) {
        console.error(e)
      }
    }

    window.addEventListener('keyup', this.keyUpHandler)
    this.$emit('apiKeys', this.apiKeys)
  },

  methods: {
    addKey (protocol) {
      const newKey = this.apiKeys[protocol]

      if (newKey && typeof newKey === 'string' && newKey.length > 0) {
        this.saveKey()
      }
    },

    removeKey (protocol) {
      this.apiKeys[protocol] = ''
      this.saveKey()
    },

    saveKey () {
      localStorage.setItem('apiKeys', JSON.stringify(this.apiKeys))
      this.$emit('apiKeys', this.apiKeys)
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

input{
  min-width: 400px;
}
</style>
