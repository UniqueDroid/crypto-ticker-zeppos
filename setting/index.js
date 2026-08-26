AppSettingsPage({
  state: { props: {}, coins: '', currency: '' },
  setState(props) {
    this.state.props = props
    this.state.coins = props.settingsStorage.getItem('coins') || ''
    this.state.currency = props.settingsStorage.getItem('currency') || ''
  },
  build(props) {
    this.setState(props)
    return View({ style: { padding: '12px' } }, [
      View({ style: { fontSize: '14px', fontWeight: 'bold', marginBottom: '6px' } }, ['Coins (comma-separated IDs)']),
      TextInput({
        value: this.state.coins, placeholder: 'bitcoin,ethereum,solana',
        onChange: (val) => { this.state.coins = val; this.state.props.settingsStorage.setItem('coins', val) },
      }),
      View({ style: { fontSize: '14px', fontWeight: 'bold', marginTop: '18px', marginBottom: '6px' } }, ['Currency (usd / eur / gbp / jpy)']),
      TextInput({
        value: this.state.currency, placeholder: 'usd',
        onChange: (val) => { this.state.currency = val; this.state.props.settingsStorage.setItem('currency', val) },
      }),
    ])
  },
})
