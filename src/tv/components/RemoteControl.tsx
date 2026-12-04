import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Delete,
  Grid,
  Info,
  Power,
  Sparkles,
  Tv,
  Volume2,
  VolumeX,
} from 'lucide-react'
import type { Channel } from '../../types/channel'

interface RemoteControlProps {
  channel: Channel
  expanded: boolean
  muted: boolean
  volume: number
  digitBuffer: string
  notFoundChannel: string | null
  onToggleExpand: () => void
  onPrevChannel: () => void
  onNextChannel: () => void
  onVolumeUp: () => void
  onVolumeDown: () => void
  onToggleMute: () => void
  onOpenWall: () => void
  onOpenInfo: () => void
  onPowerOff: () => void
  onStageCamera: () => void
  onStageConfetti: () => void
  onDigitPress: (digit: string) => void
  onDigitBackspace: () => void
  onDigitSubmit: () => void
}

const DIGITS_1_TO_9 = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

export function RemoteControl({
  channel,
  expanded,
  muted,
  volume,
  digitBuffer,
  notFoundChannel,
  onToggleExpand,
  onPrevChannel,
  onNextChannel,
  onVolumeUp,
  onVolumeDown,
  onToggleMute,
  onOpenWall,
  onOpenInfo,
  onPowerOff,
  onStageCamera,
  onStageConfetti,
  onDigitPress,
  onDigitBackspace,
  onDigitSubmit,
}: RemoteControlProps) {
  if (!expanded) {
    return (
      <div className="remote-dock is-collapsed">
        <button
          id="btn-remote-expand"
          type="button"
          className="remote-launcher"
          onClick={onToggleExpand}
          aria-label={`展開電視遙控器（第 ${channel.number} 台）`}
        >
          <Tv size={16} />
          <span>遙控器</span>
          <span className="remote-launcher-ch">· CH {channel.number}</span>
        </button>
      </div>
    )
  }

  const miniDisplayText = notFoundChannel
    ? `NO CH ${notFoundChannel}`
    : digitBuffer
      ? `CH ${digitBuffer.padEnd(4, '-')}`
      : `CH ${channel.number} · ${muted ? 'MUTE' : `${Math.round(volume * 100)}%`}`

  return (
    <aside className="remote-dock" aria-label="電視遙控器">
      <div className="remote-body">
        <button
          id="btn-remote-collapse"
          type="button"
          className="remote-handle"
          onClick={onToggleExpand}
          title="收起遙控器 (R / Esc)"
        >
          <ChevronDown size={14} />
          收起遙控器
        </button>

        <div className="remote-top-row">
          <button
            id="btn-remote-power"
            type="button"
            className="remote-power-btn"
            onClick={onPowerOff}
            title="關機彩蛋"
            aria-label="關閉電視"
          >
            <Power size={17} />
          </button>
          <div className={`remote-mini-display ${notFoundChannel ? 'is-error' : ''}`}>
            {miniDisplayText}
          </div>
        </div>

        {/* Classic 0-9 TV Numeric Keypad */}
        <div className="remote-numpad" role="group" aria-label="數字選台鍵盤">
          {DIGITS_1_TO_9.map((digit) => (
            <button
              key={digit}
              id={`btn-num-${digit}`}
              type="button"
              className="remote-num-key"
              onClick={() => onDigitPress(digit)}
            >
              {digit}
            </button>
          ))}
          <button
            id="btn-num-back"
            type="button"
            className="remote-num-key is-fn"
            onClick={onDigitBackspace}
            aria-label="退格清除"
            title="清除最後一碼"
          >
            <Delete size={13} />
          </button>
          <button
            id="btn-num-0"
            type="button"
            className="remote-num-key"
            onClick={() => onDigitPress('0')}
          >
            0
          </button>
          <button
            id="btn-num-ok"
            type="button"
            className="remote-num-key is-ok"
            onClick={onDigitSubmit}
            aria-label="確認選台"
            title="確認跳轉頻道"
          >
            OK
          </button>
        </div>

        <div className="remote-rockers">
          <div className="remote-rocker">
            <button
              id="btn-ch-next"
              type="button"
              className="remote-key"
              onClick={onNextChannel}
              aria-label="下一台"
            >
              <ChevronRight size={16} />
            </button>
            <span className="remote-rocker-label">CH 轉台</span>
            <button
              id="btn-ch-prev"
              type="button"
              className="remote-key"
              onClick={onPrevChannel}
              aria-label="上一台"
            >
              <ChevronLeft size={16} />
            </button>
          </div>

          <div className="remote-rocker">
            <button
              id="btn-vol-up"
              type="button"
              className="remote-key"
              onClick={onVolumeUp}
              aria-label="調大音量"
            >
              +
            </button>
            <span className="remote-rocker-label">VOL 音量</span>
            <button
              id="btn-vol-down"
              type="button"
              className="remote-key"
              onClick={onVolumeDown}
              aria-label="調小音量"
            >
              −
            </button>
          </div>
        </div>

        <div className="remote-grid-2">
          <button
            id="btn-remote-mute"
            type="button"
            className={`remote-key ${muted ? 'is-active' : ''}`}
            onClick={onToggleMute}
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            {muted ? '已靜音' : '靜音'}
          </button>
          <button id="btn-remote-wall" type="button" className="remote-key" onClick={onOpenWall}>
            <Grid size={14} />
            頻道總覽
          </button>
        </div>

        <button id="btn-remote-info" type="button" className="remote-key" onClick={onOpenInfo}>
          <Info size={14} />
          本台節目資訊
        </button>

        {channel.supportsRemoteProtocol && (
          <>
            <div className="remote-section-label">Stage Link · 舞台遙控</div>
            <div className="remote-stage-row">
              <button
                id="btn-stage-camera"
                type="button"
                className="remote-stage-btn"
                onClick={onStageCamera}
              >
                <Camera size={14} />
                鏡頭
              </button>
              <button
                id="btn-stage-confetti"
                type="button"
                className="remote-stage-btn is-encore"
                onClick={onStageConfetti}
              >
                <Sparkles size={14} />
                安可
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
