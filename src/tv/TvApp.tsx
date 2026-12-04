import { useCallback, useEffect, useRef, useState } from 'react'
import { synthEngine } from '../audio/synthEngine'
import { isStageMessage, postToStage } from '../protocol/remoteProtocol'
import { getChannels, resolveChannelEmbedUrl } from '../services/channelService'
import { getGuestProfile, isDisplayModeActive } from '../services/guestIdentity'
import type { GuestProfile } from '../types/event'
import { ChannelInfoDrawer } from './components/ChannelInfoDrawer'
import { ChannelWall } from './components/ChannelWall'
import { GuestCheckInGate } from './components/GuestCheckInGate'
import { PowerOffScreen } from './components/PowerOffScreen'
import { RemoteControl } from './components/RemoteControl'
import { SignalWantedChannel } from './components/SignalWantedChannel'
import { TvIntro } from './components/TvIntro'
import { useTvStore } from './store'

export function TvApp() {
  const {
    power,
    channels,
    currentIndex,
    volume,
    muted,
    remoteExpanded,
    wallOpen,
    infoOpen,
    staticBurstKey,
    osdVisible,
    setPower,
    setChannels,
    selectChannelIndex,
    nextChannel,
    prevChannel,
    adjustVolume,
    toggleMuted,
    setRemoteExpanded,
    setWallOpen,
    setInfoOpen,
    setOsdVisible,
  } = useTvStore()

  const iframeRef = useRef<HTMLIFrameElement | null>(null)
  const currentChannel = channels[currentIndex] ?? channels[0]

  const [guestProfile, setGuestProfile] = useState<GuestProfile | null>(() => getGuestProfile())
  const [displayMode, setDisplayMode] = useState<boolean>(() => isDisplayModeActive())
  const [editProfileOpen, setEditProfileOpen] = useState(false)

  const needsCheckIn = !guestProfile && !displayMode

  // Hydrate channels via unified data service (static JSON now, Supabase later)
  useEffect(() => {
    let active = true
    void getChannels().then((list) => {
      if (active && list.length > 0) {
        setChannels(list)
      }
    })
    return () => {
      active = false
    }
  }, [setChannels])

  // Sync audio engine and embedded stage whenever volume or mute changes
  useEffect(() => {
    synthEngine.setVolume(volume)
    synthEngine.setMuted(muted)
    postToStage(iframeRef.current, {
      source: 'encore-tv-host',
      type: 'encore:set-volume',
      volume,
    })
    postToStage(iframeRef.current, {
      source: 'encore-tv-host',
      type: 'encore:set-muted',
      muted,
    })
  }, [volume, muted])

  // Sync URL query param (?ch=2026) so every channel is directly shareable
  useEffect(() => {
    if (power !== 'on' || !currentChannel) return
    const url = new URL(window.location.href)
    url.searchParams.set('ch', String(currentChannel.number))
    window.history.replaceState(null, '', url.toString())
  }, [power, currentChannel])

  // Gently fade OSD opacity after tuning
  useEffect(() => {
    if (!osdVisible) return
    const timer = window.setTimeout(() => setOsdVisible(false), 3200)
    return () => window.clearTimeout(timer)
  }, [osdVisible, currentIndex, volume, muted, setOsdVisible])

  // Listen for readiness handshake from embedded 3D stages
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!isStageMessage(event.data)) return
      if (event.data.type === 'encore:ready') {
        postToStage(iframeRef.current, {
          source: 'encore-tv-host',
          type: 'encore:set-volume',
          volume,
        })
        postToStage(iframeRef.current, {
          source: 'encore-tv-host',
          type: 'encore:set-muted',
          muted,
        })
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [volume, muted])

  const handleTurnOn = useCallback(() => {
    synthEngine.playTvPowerOn()
    setPower('on')
  }, [setPower])

  const handleTune = useCallback(
    (action: () => void) => {
      synthEngine.playClick()
      synthEngine.playChannelStatic()
      action()
    },
    [],
  )

  // Global keyboard shortcuts (← → tune, G channel wall, I info, M mute, R remote, Esc close)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (needsCheckIn || editProfileOpen) return
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return

      if (power === 'intro' && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault()
        handleTurnOn()
        return
      }
      if (power !== 'on') return

      switch (event.key) {
        case 'ArrowRight':
          event.preventDefault()
          handleTune(nextChannel)
          break
        case 'ArrowLeft':
          event.preventDefault()
          handleTune(prevChannel)
          break
        case '+':
        case '=':
          synthEngine.playClick()
          adjustVolume(0.1)
          break
        case '-':
          synthEngine.playClick()
          adjustVolume(-0.1)
          break
        case 'm':
        case 'M':
          synthEngine.playClick()
          toggleMuted()
          break
        case 'g':
        case 'G':
          synthEngine.playClick()
          setWallOpen(!wallOpen)
          break
        case 'i':
        case 'I':
          synthEngine.playClick()
          setInfoOpen(!infoOpen)
          break
        case 'r':
        case 'R':
          synthEngine.playClick()
          setRemoteExpanded(!remoteExpanded)
          break
        case 'Escape':
          if (wallOpen) setWallOpen(false)
          else if (infoOpen) setInfoOpen(false)
          else if (remoteExpanded) setRemoteExpanded(false)
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    needsCheckIn,
    editProfileOpen,
    power,
    wallOpen,
    infoOpen,
    remoteExpanded,
    handleTurnOn,
    handleTune,
    nextChannel,
    prevChannel,
    adjustVolume,
    toggleMuted,
    setWallOpen,
    setInfoOpen,
    setRemoteExpanded,
  ])

  if (!currentChannel) return null

  return (
    <div className="tv-shell">
      {(needsCheckIn || editProfileOpen) && (
        <GuestCheckInGate
          existingProfile={guestProfile}
          onComplete={(profile) => {
            setGuestProfile(profile)
            setDisplayMode(false)
            setEditProfileOpen(false)
            if (power === 'intro') {
              handleTurnOn()
            }
          }}
          onSkipDisplayMode={() => {
            setDisplayMode(true)
            setEditProfileOpen(false)
          }}
          onClose={editProfileOpen ? () => setEditProfileOpen(false) : undefined}
        />
      )}

      {!needsCheckIn && power === 'intro' && (
        <TvIntro
          initialChannel={currentChannel}
          channelCount={channels.length}
          onTurnOn={handleTurnOn}
          onOpenWall={() => {
            synthEngine.playClick()
            setPower('on')
            setWallOpen(true)
          }}
        />
      )}

      {!needsCheckIn && power === 'off' && <PowerOffScreen onRestart={handleTurnOn} />}

      {!needsCheckIn && power === 'on' && (
        <div className="tv-viewport">
          <div className="tv-top-bar">
            <div className="tv-top-left-group">
              <button
                type="button"
                className="tv-brand-chip"
                onClick={() => {
                  synthEngine.playClick()
                  setWallOpen(true)
                }}
                title="打開頻道總覽 (G)"
              >
                <span className="tv-brand-dot" />
                ENCORE CHINESE TAIPEI
              </button>

              {guestProfile ? (
                <button
                  type="button"
                  className="tv-guest-chip"
                  onClick={() => {
                    synthEngine.playClick()
                    setEditProfileOpen(true)
                  }}
                  title="點擊修改活動暱稱與代表色"
                >
                  <span
                    className="tv-guest-color-dot"
                    style={{ backgroundColor: guestProfile.color }}
                  />
                  {guestProfile.avatar} {guestProfile.nickname}
                </button>
              ) : (
                <button
                  type="button"
                  className="tv-guest-chip"
                  onClick={() => {
                    synthEngine.playClick()
                    setEditProfileOpen(true)
                  }}
                  title="目前為大螢幕模式，點擊可登記玩家名牌"
                >
                  📺 大螢幕模式
                </button>
              )}

              <a
                href="./admin/"
                target="_blank"
                rel="noreferrer"
                className="tv-guest-chip"
                title="開啟主持人導播後台"
              >
                🎛️ 後台
              </a>
            </div>

            <div className={`tv-osd ${osdVisible ? '' : 'is-faded'}`}>
              <div className="tv-osd-number">CH {currentChannel.number}</div>
              <div className="tv-osd-title">{currentChannel.title}</div>
              <div className="tv-osd-volume">
                {muted ? 'MUTED' : `VOL ${Math.round(volume * 100)}%`}
              </div>
            </div>
          </div>

          {staticBurstKey > 0 && <div key={staticBurstKey} className="tv-static-overlay" aria-hidden="true" />}

          {currentChannel.kind === 'signal-wanted' ? (
            <SignalWantedChannel />
          ) : (
            <iframe
              key={currentChannel.id}
              ref={iframeRef}
              src={resolveChannelEmbedUrl(currentChannel)}
              title={`CH ${currentChannel.number} ${currentChannel.title}`}
              className="tv-iframe"
              allow="autoplay; fullscreen; accelerometer; gyroscope"
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation"
            />
          )}

          <RemoteControl
            channel={currentChannel}
            expanded={remoteExpanded}
            muted={muted}
            volume={volume}
            onToggleExpand={() => {
              synthEngine.playClick()
              setRemoteExpanded(!remoteExpanded)
            }}
            onPrevChannel={() => handleTune(prevChannel)}
            onNextChannel={() => handleTune(nextChannel)}
            onVolumeUp={() => {
              synthEngine.playClick()
              adjustVolume(0.1)
            }}
            onVolumeDown={() => {
              synthEngine.playClick()
              adjustVolume(-0.1)
            }}
            onToggleMute={() => {
              synthEngine.playClick()
              toggleMuted()
            }}
            onOpenWall={() => {
              synthEngine.playClick()
              setWallOpen(true)
            }}
            onOpenInfo={() => {
              synthEngine.playClick()
              setInfoOpen(true)
            }}
            onPowerOff={() => {
              synthEngine.playClick()
              setPower('off')
            }}
            onStageScene={() => {
              synthEngine.playClick()
              postToStage(iframeRef.current, {
                source: 'encore-tv-host',
                type: 'encore:cycle-scene',
              })
            }}
            onStageCamera={() => {
              synthEngine.playClick()
              postToStage(iframeRef.current, {
                source: 'encore-tv-host',
                type: 'encore:cycle-camera',
              })
            }}
            onStageTroupe={() => {
              synthEngine.playClick()
              postToStage(iframeRef.current, {
                source: 'encore-tv-host',
                type: 'encore:cycle-troupe',
              })
            }}
            onStageConfetti={() => {
              synthEngine.playConfettiPop()
              postToStage(iframeRef.current, {
                source: 'encore-tv-host',
                type: 'encore:trigger-confetti',
              })
            }}
          />
        </div>
      )}

      {wallOpen && (
        <ChannelWall
          channels={channels}
          currentNumber={currentChannel.number}
          onSelect={(idx) => handleTune(() => selectChannelIndex(idx))}
          onClose={() => setWallOpen(false)}
        />
      )}

      {infoOpen && <ChannelInfoDrawer channel={currentChannel} onClose={() => setInfoOpen(false)} />}
    </div>
  )
}
