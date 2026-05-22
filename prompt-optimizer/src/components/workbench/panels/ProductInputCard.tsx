import { Tags } from 'lucide-react'
import type { PromptRequest } from '../../../types'

type ProductInputCardProps = {
  request: PromptRequest
  onFieldChange: (
    field: 'productName' | 'audience' | 'userDescription',
    value: string,
  ) => void
  onSellingPointsChange: (value: string) => void
  onParseDescription: () => void
}

export function ProductInputCard({
  request,
  onFieldChange,
  onSellingPointsChange,
  onParseDescription,
}: ProductInputCardProps) {
  return (
    <section className="panel product-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">商品信息卡</p>
          <h2>需求输入</h2>
        </div>
        <Tags aria-hidden="true" size={20} />
      </div>
      <label className="field">
        <span>商品名称</span>
        <input
          onChange={(event) => onFieldChange('productName', event.target.value)}
          value={request.productName}
        />
      </label>
      <label className="field">
        <span>核心卖点</span>
        <input
          onChange={(event) => onSellingPointsChange(event.target.value)}
          value={request.sellingPoints.join('，')}
        />
      </label>
      <label className="field">
        <span>目标人群</span>
        <input
          onChange={(event) => onFieldChange('audience', event.target.value)}
          value={request.audience}
        />
      </label>
      <label className="field">
        <span>原始描述</span>
        <textarea
          onChange={(event) => onFieldChange('userDescription', event.target.value)}
          rows={3}
          value={request.userDescription}
        />
      </label>
      <button className="secondary-action" onClick={onParseDescription} type="button">
        解析描述
      </button>
    </section>
  )
}
