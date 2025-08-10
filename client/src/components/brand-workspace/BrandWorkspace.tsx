import React from 'react';
import { useBrandBrain } from '@/hooks/useBrandBrain';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Brain, Palette, Settings, Target, Lightbulb } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface BrandWorkspaceProps {
  userId: number;
}

export function BrandWorkspace({ userId }: BrandWorkspaceProps) {
  const { brain, isLoading, error, refetch } = useBrandBrain(userId);
  const { toast } = useToast();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="animate-spin w-6 h-6 border-2 border-wasper-gold border-t-transparent rounded-full mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading your brand workspace...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200">
        <CardContent className="p-6 text-center">
          <p className="text-red-600 mb-2">Failed to load brand workspace</p>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { profile, kit, preferences, examples } = brain || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-wasper-gold to-amber-400 flex items-center justify-center">
          <Brain className="w-5 h-5 text-wasper-dark" />
        </div>
        <div>
          <h2 className="text-xl font-semibold">Brand Workspace</h2>
          <p className="text-sm text-muted-foreground">
            Your personalized brand intelligence that powers all AI features
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Brand Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="w-4 h-4" />
              Brand Profile
            </CardTitle>
            <CardDescription>
              Your brand voice, positioning, and guidelines
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {profile ? (
              <>
                <div>
                  <span className="text-xs font-medium text-muted-foreground">Tone:</span>
                  <Badge variant="secondary" className="ml-2">
                    {profile.tone || 'Professional'}
                  </Badge>
                </div>
                {profile.niche && (
                  <div>
                    <span className="text-xs font-medium text-muted-foreground">Niche:</span>
                    <p className="text-sm mt-1">{profile.niche}</p>
                  </div>
                )}
                {profile.primaryOffer && (
                  <div>
                    <span className="text-xs font-medium text-muted-foreground">Primary Offer:</span>
                    <p className="text-sm mt-1">{profile.primaryOffer}</p>
                  </div>
                )}
                {profile.locales && profile.locales.length > 0 && (
                  <div>
                    <span className="text-xs font-medium text-muted-foreground">Target Locations:</span>
                    <div className="flex gap-1 mt-1">
                      {profile.locales.map((locale) => (
                        <Badge key={locale} variant="outline" className="text-xs">
                          {locale}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Setting up your brand profile...</p>
            )}
          </CardContent>
        </Card>

        {/* Brand Kit */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Palette className="w-4 h-4" />
              Brand Kit
            </CardTitle>
            <CardDescription>
              Colors, fonts, and visual identity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {kit ? (
              <>
                <div>
                  <span className="text-xs font-medium text-muted-foreground">Colors:</span>
                  <div className="flex gap-2 mt-1">
                    <div 
                      className="w-6 h-6 rounded border"
                      style={{ backgroundColor: kit.primaryColor }}
                      title={`Primary: ${kit.primaryColor}`}
                    />
                    <div 
                      className="w-6 h-6 rounded border"
                      style={{ backgroundColor: kit.secondaryColor }}
                      title={`Secondary: ${kit.secondaryColor}`}
                    />
                  </div>
                </div>
                <div>
                  <span className="text-xs font-medium text-muted-foreground">Font:</span>
                  <p className="text-sm mt-1" style={{ fontFamily: kit.fontFamily }}>
                    {kit.fontFamily}
                  </p>
                </div>
                {kit.ctaDefaults && (
                  <div>
                    <span className="text-xs font-medium text-muted-foreground">Default CTAs:</span>
                    <div className="flex gap-1 mt-1">
                      {Object.entries(kit.ctaDefaults as any).map(([key, value]) => (
                        <Badge key={key} variant="outline" className="text-xs">
                          {value as string}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Setting up your brand kit...</p>
            )}
          </CardContent>
        </Card>

        {/* Brand Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Settings className="w-4 h-4" />
              Preferences
            </CardTitle>
            <CardDescription>
              AI behavior and content style preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {preferences ? (
              <>
                {preferences.addLocality && (
                  <Badge variant="secondary" className="text-xs">Include Irish References</Badge>
                )}
                {preferences.emphasizeValue && (
                  <Badge variant="secondary" className="text-xs">Emphasize Value</Badge>
                )}
                {preferences.includeTestimonials && (
                  <Badge variant="secondary" className="text-xs">Social Proof</Badge>
                )}
                {preferences.focusOnBenefits && (
                  <Badge variant="secondary" className="text-xs">Benefits-Focused</Badge>
                )}
                {preferences.lessFormal && (
                  <Badge variant="secondary" className="text-xs">Conversational</Badge>
                )}
                {preferences.useEmoji && (
                  <Badge variant="secondary" className="text-xs">Use Emojis</Badge>
                )}
                {preferences.strongerCta && (
                  <Badge variant="secondary" className="text-xs">Strong CTAs</Badge>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Setting up preferences...</p>
            )}
          </CardContent>
        </Card>

        {/* Brand Examples */}
        <Card className="md:col-span-2 lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Lightbulb className="w-4 h-4" />
              Brand Examples
            </CardTitle>
            <CardDescription>
              Approved content examples for AI learning
            </CardDescription>
          </CardHeader>
          <CardContent>
            {examples && examples.length > 0 ? (
              <div className="space-y-2">
                {examples.map((example) => (
                  <div key={example.id} className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <Badge variant="outline" className="text-xs">
                        {example.kind}
                      </Badge>
                      {example.isApproved && (
                        <Badge variant="default" className="text-xs bg-green-100 text-green-800">
                          Approved
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-medium">{example.label}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                      {example.content}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <Lightbulb className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No examples yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Examples will be added automatically as you use AI features
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Status Summary */}
      <Card className="border-wasper-gold/20 bg-wasper-gold/5">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-wasper-dark">Brand Intelligence Active</h3>
              <p className="text-sm text-muted-foreground">
                All AI features now use your personalized brand data to generate on-brand content
              </p>
            </div>
            <Brain className="w-6 h-6 text-wasper-gold" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}