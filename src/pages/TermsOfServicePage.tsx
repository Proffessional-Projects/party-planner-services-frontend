import { LegalDocumentPage } from '@/components/legal/LegalDocumentPage'

import termsMarkdown from '../../TERMS_OF_SERVICE_README.md?raw'

const TermsOfServicePage = () => {
  return <LegalDocumentPage markdown={termsMarkdown} />
}

export default TermsOfServicePage
