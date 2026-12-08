import { formatAddress } from './index.js'

const address = {
  addressLine1: '1 Development Road',
  addressLine2: 'Building 2',
  townOrCity: 'Development',
  county: 'Devonshire',
  postcode: 'DV1 6RP'
}

describe('formatAddress', () => {
  describe('as html', () => {
    it('joins every saved line, dropping blanks', () => {
      expect(
        formatAddress({ ...address, addressLine2: '', county: null })
      ).toBe('1 Development Road<br>Development<br>DV1 6RP')
    })

    it('escapes user-controlled lines so only the br tags are markup', () => {
      expect(
        formatAddress({ ...address, addressLine1: '<script>alert(1)</script>' })
      ).toBe(
        '&lt;script&gt;alert(1)&lt;/script&gt;<br>Building 2<br>Development<br>Devonshire<br>DV1 6RP'
      )
    })

    it('escapes every html special character, ampersands only once', () => {
      expect(formatAddress({ addressLine1: `Smith & Sons' "Yard" <1>` })).toBe(
        'Smith &amp; Sons&#39; &quot;Yard&quot; &lt;1&gt;'
      )
    })

    it.each([undefined, null, {}])('renders nothing for %j', (value) => {
      expect(formatAddress(value)).toBe('')
    })
  })

  describe('on a single line', () => {
    const options = { singleLine: true }

    it('joins every part with commas', () => {
      expect(formatAddress(address, options)).toBe(
        '1 Development Road, Building 2, Development, Devonshire, DV1 6RP'
      )
    })

    it('leaves out empty and missing parts', () => {
      expect(
        formatAddress(
          { ...address, addressLine2: '', county: undefined },
          options
        )
      ).toBe('1 Development Road, Development, DV1 6RP')
    })

    it('leaves html special characters for the template to escape', () => {
      expect(formatAddress({ addressLine1: 'Smith & Sons' }, options)).toBe(
        'Smith & Sons'
      )
    })

    it.each([undefined, null, {}])(
      'returns an empty string for %j',
      (value) => {
        expect(formatAddress(value, options)).toBe('')
      }
    )
  })
})
