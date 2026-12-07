import React from 'react'

import Modal from '@/components/core/Modal'
import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { LISTING_TYPE } from '@/module/listing/constants/enums'
import { LISTING_CREATION_CARDS } from '@/module/listing/constants/listingCards'

interface CreateListingSelectionModalProps {
  isOpen: boolean
  onOpenChange: React.Dispatch<React.SetStateAction<boolean>>
  onSelectType: (type: LISTING_TYPE) => void
}

const { common, listing } = strings

const CreateListingSelectionModal = ({
  isOpen,
  onOpenChange,
  onSelectType
}: CreateListingSelectionModalProps) => {
  const handleCardClick = (type: LISTING_TYPE) => {
    onSelectType(type)
  }

  return (
    <Modal
      open={isOpen}
      handleCloseModal={(open) => onOpenChange(open)}
      title={listing.creation.modalTitle}
      contentClassName="max-w-4xl my-4 max-h-[85vh] overflow-y-auto"
    >
      <div className="mt-4 space-y-6">
        <div className="space-y-2 text-center">
          <Typography variant="title" className="text-party-charcoal">
            {listing.creation.modalQuestion}
          </Typography>
          <Typography variant="extraSmall" className="text-party-gray">
            {listing.creation.modalSubtext}
          </Typography>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {LISTING_CREATION_CARDS.map((card) => (
            <button
              key={card.type}
              type="button"
              onClick={() => handleCardClick(card.type)}
              className="flex h-full flex-col items-center justify-center rounded-2xl border border-muted bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-party-charcoal/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-charcoal focus-visible:ring-offset-2"
            >
              <div className="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-party-charcoal/5 text-party-charcoal">
                <card.icon className="size-6" />
              </div>
              <Typography className="mb-2 font-semibold text-party-charcoal">
                {card.title}
              </Typography>
              <Typography
                variant="extraSmall"
                className="text-center text-party-gray"
              >
                {card.description}
              </Typography>
            </button>
          ))}
        </div>

        <div className="mt-2 flex justify-center">
          <Button
            variant="outline"
            type="button"
            className="w-full sm:w-auto sm:px-10"
            onClick={() => onOpenChange(false)}
          >
            {common.cancel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default CreateListingSelectionModal
