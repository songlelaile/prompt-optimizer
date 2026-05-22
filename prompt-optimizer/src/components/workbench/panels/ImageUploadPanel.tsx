import { ImagePlus, Upload } from 'lucide-react'
import { type DragEvent, type ChangeEvent, useRef } from 'react'

export type UploadedImage = {
  name: string
  size: number
  previewUrl: string
}

type ImageUploadPanelProps = {
  uploadedImage: UploadedImage | null
  onImageSelected: (file: File) => void
}

function formatFileSize(size: number) {
  if (size >= 1024 * 1024) {
    return `${(size / 1024 / 1024).toFixed(1)} MB`
  }

  return `${Math.max(1, Math.round(size / 1024))} KB`
}

export function ImageUploadPanel({
  uploadedImage,
  onImageSelected,
}: ImageUploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (file) {
      onImageSelected(file)
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    const file = event.dataTransfer.files[0]

    if (file) {
      onImageSelected(file)
    }
  }

  return (
    <section className="panel upload-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">图片上传区</p>
          <h2>商品图 / 竞品图 / 风格图</h2>
        </div>
        <ImagePlus aria-hidden="true" size={20} />
      </div>
      <input
        accept="image/*"
        className="sr-only"
        onChange={handleInputChange}
        ref={inputRef}
        type="file"
      />
      <div
        className={uploadedImage ? 'upload-dropzone has-preview' : 'upload-dropzone'}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
      >
        {uploadedImage ? (
          <img alt={uploadedImage.name} src={uploadedImage.previewUrl} />
        ) : (
          <>
            <Upload aria-hidden="true" size={28} />
            <span>选择图片</span>
          </>
        )}
      </div>
      <div className="upload-meta">
        <span>{uploadedImage ? uploadedImage.name : '本地预览'}</span>
        <span>{uploadedImage ? formatFileSize(uploadedImage.size) : '占位分析'}</span>
      </div>
    </section>
  )
}
