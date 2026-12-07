import { LegalDocumentPage } from '@/components/legal/LegalDocumentPage'

import privacyMarkdown from '../../PRIVACY_POLICY_README.md?raw'

const PrivacyPolicyPage = () => {
  return <LegalDocumentPage markdown={privacyMarkdown} />
}

export default PrivacyPolicyPage
