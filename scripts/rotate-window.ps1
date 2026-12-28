# Private Windows desktop client. Only the parent register process speaks on
# these pipes. Never echo entries, launch a browser or persist enrolment data.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
trap { exit 1 }
if (-not [Console]::IsInputRedirected -or -not [Console]::IsOutputRedirected) { exit 1 }
$utf8 = [Text.UTF8Encoding]::new($false, $true)
[Console]::SetIn([IO.StreamReader]::new([Console]::OpenStandardInput(), $utf8, $false))
[Console]::SetOut([IO.StreamWriter]::new([Console]::OpenStandardOutput(), $utf8))
Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase

# Capture protection is advisory. Windows versions and remote sessions differ.
try {
    Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class BhumiWindowPrivacy {
    [DllImport("user32.dll")]
    public static extern bool SetWindowDisplayAffinity(IntPtr window, uint affinity);
}
'@
} catch { }

# This markup is constant. All account and response text goes to text properties.
$markup = @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="BhumiSetu | Administrator security" Width="552" Height="564"
        WindowStartupLocation="CenterScreen" Background="#FAFBF7"
        FontFamily="Segoe UI" FontSize="14" Foreground="#153B32"
        UseLayoutRounding="True" TextOptions.TextFormattingMode="Display">
    <Window.Resources>
        <Style TargetType="TextBlock">
            <Setter Property="TextWrapping" Value="Wrap"/>
        </Style>
        <Style x:Key="Label" TargetType="TextBlock">
            <Setter Property="FontWeight" Value="SemiBold"/>
            <Setter Property="Margin" Value="0,11,0,5"/>
        </Style>
        <Style TargetType="PasswordBox">
            <Setter Property="Padding" Value="10,6"/>
            <Setter Property="VerticalContentAlignment" Value="Center"/>
            <Setter Property="FontSize" Value="17"/>
            <Setter Property="MaxLength" Value="256"/>
            <Setter Property="Height" Value="41"/>
            <Setter Property="BorderBrush" Value="#739689"/>
            <Setter Property="Background" Value="White"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="PasswordBox">
                        <Border x:Name="Frame" Background="{TemplateBinding Background}" CornerRadius="6"
                                BorderThickness="1" BorderBrush="{TemplateBinding BorderBrush}">
                            <ScrollViewer x:Name="PART_ContentHost"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsKeyboardFocused" Value="True">
                                <Setter TargetName="Frame" Property="BorderThickness" Value="2"/>
                                <Setter TargetName="Frame" Property="BorderBrush" Value="#00684D"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
        <Style TargetType="Button">
            <Setter Property="Padding" Value="18,10"/>
            <Setter Property="MinWidth" Value="92"/>
            <Setter Property="FontWeight" Value="SemiBold"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Background" Value="#00674E"/>
            <Setter Property="Foreground" Value="White"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="Frame" CornerRadius="7" Background="{TemplateBinding Background}"
                                BorderThickness="2" BorderBrush="Transparent" Padding="{TemplateBinding Padding}">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"
                                              RecognizesAccessKey="True"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsKeyboardFocused" Value="True">
                                <Setter TargetName="Frame" Property="BorderBrush" Value="#B8770C"/>
                            </Trigger>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="Frame" Property="Opacity" Value="0.86"/>
                            </Trigger>
                            <Trigger Property="IsEnabled" Value="False">
                                <Setter TargetName="Frame" Property="Opacity" Value="0.60"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
    </Window.Resources>
    <Grid>
        <Grid.RowDefinitions>
            <RowDefinition Height="Auto"/>
            <RowDefinition Height="*"/>
            <RowDefinition Height="Auto"/>
        </Grid.RowDefinitions>
        <Border Background="#064D3F" Padding="27,15">
            <DockPanel LastChildFill="False">
                <Path Width="23" Height="26" Stretch="Uniform" Fill="#E3BD72" Margin="0,0,11,0"
                      Data="M2,2 L22,2 L22,12 C22,18 18,22 12,25 C6,22 2,18 2,12 Z M6,12 L10,16 L18,8 L16,6 L10,12 L8,10 Z"/>
                <TextBlock Foreground="White" Text="BhumiSetu" FontWeight="SemiBold" FontSize="19"/>
                <TextBlock Name="EnvironmentName" DockPanel.Dock="Right" VerticalAlignment="Center" Foreground="#D7F0E4"
                           Text="Windows administrator" FontSize="13"/>
            </DockPanel>
        </Border>
        <ScrollViewer Name="Page" Grid.Row="1" VerticalScrollBarVisibility="Auto" HorizontalScrollBarVisibility="Disabled">
            <StackPanel Margin="28,20,28,14">
                <TextBlock Name="Step" Foreground="#00624A" FontSize="12" FontWeight="Bold" Text="STEP 1 OF 2"/>
                <TextBlock Name="Heading" Text="Verify your sign-in" FontSize="25" Margin="0,3,0,7" FontWeight="SemiBold"/>
                <TextBlock Name="Hint" Foreground="#3E6056" LineHeight="21"
                    Text="Use your current password and a fresh code from your existing authenticator. Keep this window private."/>
                <StackPanel Name="CurrentPanel" Margin="0,8,0,0">
                    <Border Background="#E6F1EA" CornerRadius="6" Padding="12,9" Margin="0,6,0,2">
                        <TextBlock Name="Account" FontWeight="SemiBold" AutomationProperties.Name="Administrator email"/>
                    </Border>
                    <TextBlock Style="{StaticResource Label}" Text="Current password"/>
                    <PasswordBox Name="CurrentPassword" AutomationProperties.Name="Current password"/>
                    <TextBlock Style="{StaticResource Label}" Text="Current authenticator code"/>
                    <PasswordBox Name="CurrentCode" MaxLength="12" AutomationProperties.Name="Current six-digit authenticator code"/>
                </StackPanel>
                <WrapPanel Name="ReplacePanel" Margin="0,8,0,0" Visibility="Collapsed">
                    <StackPanel Width="260" Margin="0,9,25,0">
                        <Border Background="White" BorderBrush="#CDDCD4" BorderThickness="1" CornerRadius="8" Padding="9">
                            <Image Name="Enrollment" Width="240" Height="240" RenderOptions.BitmapScalingMode="NearestNeighbor"
                                   AutomationProperties.Name="Scan this QR code with your authenticator app"/>
                        </Border>
                        <TextBlock Name="NewLabel" TextAlignment="Center" Margin="2,7,2,0" FontWeight="SemiBold" FontSize="13"/>
                        <TextBlock Name="Countdown" TextAlignment="Center" Margin="0,3,0,0" Foreground="#775015"/>
                    </StackPanel>
                    <StackPanel Width="360">
                        <TextBlock Style="{StaticResource Label}" Text="New password"/>
                        <PasswordBox Name="NewPassword" AutomationProperties.Name="New password, 15 to 128 characters"/>
                        <TextBlock Foreground="#426358" Text="Use 15 to 128 characters and a unique password." FontSize="13" Margin="0,4,0,0"/>
                        <TextBlock Style="{StaticResource Label}" Text="Confirm new password"/>
                        <PasswordBox Name="ConfirmPassword" AutomationProperties.Name="Confirm new password"/>
                        <TextBlock Style="{StaticResource Label}" Text="New authenticator code"/>
                        <PasswordBox Name="NewCode" MaxLength="12" AutomationProperties.Name="New six-digit authenticator code"/>
                        <TextBlock Text="Enter the six digits from the new entry." Foreground="#426358" FontSize="13" Margin="0,4,0,0"/>
                    </StackPanel>
                </WrapPanel>
            </StackPanel>
        </ScrollViewer>
        <StackPanel Grid.Row="2">
            <Border Name="Notice" Background="#FCEDE7" Padding="12,9" Margin="28,2,28,8" CornerRadius="6" Visibility="Collapsed">
                <TextBlock Name="Feedback" Foreground="#862B17" FontWeight="SemiBold" Focusable="True"/>
            </Border>
            <Border Background="White" BorderBrush="#D7E2DB" BorderThickness="0,1,0,0" Padding="26,14">
                <StackPanel Orientation="Horizontal" HorizontalAlignment="Right">
                    <Button Name="CloseButton" IsCancel="True" Content="_Cancel" Background="#E5EFE9" Foreground="#104D3B"/>
                    <Button Name="NextButton" IsDefault="True" Content="_Verify and continue" Margin="10,0,0,0"/>
                </StackPanel>
            </Border>
        </StackPanel>
    </Grid>
</Window>
'@

$window = [Windows.Markup.XamlReader]::Parse($markup)
$ui = @{}
foreach ($match in [regex]::Matches($markup, '\sName="([A-Za-z]+)"')) {
    $key = $match.Groups[1].Value
    $ui[$key] = $window.FindName($key)
}
$area = [Windows.SystemParameters]::WorkArea
$window.Width = [Math]::Min([double]$window.Width, $area.Width - 12)
$window.Height = [Math]::Min([double]$window.Height, $area.Height - 12)
$window.MinWidth = [Math]::Min(465.0, $window.Width)
$window.MinHeight = [Math]::Min(365.0, $window.Height)
$timer = [Windows.Threading.DispatcherTimer]::new()
$timer.Interval = [TimeSpan]::FromSeconds(1)
$script:stage = 'current'
$script:expiresAt = 0
$script:dockerSetup = $false

function Clear-RotationInputs {
    foreach ($name in 'CurrentPassword','CurrentCode','NewPassword','ConfirmPassword','NewCode') {
        $ui[$name].Clear()
    }
}

function Clear-RotationForm {
    $timer.Stop()
    Clear-RotationInputs
    $ui.Enrollment.Source = $null
    $ui.NewLabel.Text = ''
    $ui.Account.Text = ''
    $ui.Feedback.Text = ''
    $ui.Notice.Visibility = 'Collapsed'
}

function Show-RotationError([string]$message) {
    $ui.Feedback.Text = $message
    $ui.Notice.Visibility = 'Visible'
    [void]$ui.Feedback.Focus()
}

function Complete-RotationForm([string]$stage, [string]$message) {
    Clear-RotationForm
    $script:stage = $stage
    $ui.CurrentPanel.Visibility = 'Collapsed'
    $ui.ReplacePanel.Visibility = 'Collapsed'
    $ui.NextButton.Visibility = 'Collapsed'
    $ui.CloseButton.Content = '_Close'
    $ui.CloseButton.IsDefault = $true
    $ui.Step.Text = 'ADMINISTRATOR SECURITY'
    $ui.Heading.Text = if ($script:dockerSetup) {
        if ($stage -eq 'done') { 'Docker administrator ready' } else { 'Docker setup stopped' }
    } elseif ($stage -eq 'done') { 'Sign-in details updated' } else { 'Rotation stopped' }
    $ui.Hint.Text = $message
    $ui.Page.ScrollToTop()
    [void]$ui.CloseButton.Focus()
}

function Update-RotationClock {
    $seconds = [Math]::Ceiling(($script:expiresAt - [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()) / 1000)
    if ($seconds -le 0) {
        Complete-RotationForm 'blocked' 'This setup expired. Discard the unconfirmed entry and reopen the window to start again.'
        return
    }
    $ui.Countdown.Text = 'Setup expires in {0:m\:ss}' -f [TimeSpan]::FromSeconds($seconds)
}

function Show-RotationEnrollment($reply) {
    if (-not $reply.qr -or -not $reply.label -or -not $reply.expiresAt) { throw 'Invalid enrolment' }
    $script:expiresAt = [long]$reply.expiresAt
    $image = [Windows.Media.Imaging.BitmapImage]::new()
    $buffer = [Convert]::FromBase64String($reply.qr)
    $stream = [IO.MemoryStream]::new($buffer, $false)
    try {
        $image.BeginInit()
        $image.CacheOption = 'OnLoad'
        $image.StreamSource = $stream
        $image.EndInit()
        $image.Freeze()
    } finally {
        $stream.Dispose()
        [Array]::Clear($buffer, 0, $buffer.Length)
    }

    Clear-RotationForm
    $script:stage = 'replace'
    $ui.Step.Text = 'STEP 2 OF 2'
    $ui.Heading.Text = 'Set up your new sign-in'
    $ui.Hint.Text = 'Add a new account in your authenticator and scan this QR code. Keep your old entry until you have signed in with the new one.'
    $ui.NewLabel.Text = $reply.label
    $ui.Enrollment.Source = $image
    $ui.CurrentPanel.Visibility = 'Collapsed'
    $ui.ReplacePanel.Visibility = 'Visible'
    $ui.NextButton.Content = '_Update and sign out'
    if ($script:dockerSetup) {
        $ui.Step.Text = 'LOCAL DOCKER   /   HTTPS   /   LOCALHOST:8443'
        $ui.Heading.Text = 'Activate the Docker administrator'
        $ui.Hint.Text = 'Scan as a separate Docker entry. Keep your Windows entry. Choose a unique password, then enter a code from the new entry. Never share or save this screen.'
        $ui.NextButton.Content = '_Activate Docker administrator'
    }
    if ($window.WindowState -eq 'Normal') {
        $window.Width = [Math]::Min(760.0, $area.Width - 12)
        $window.Height = [Math]::Min(658.0, $area.Height - 12)
        $window.Left = $area.Left + ($area.Width - $window.Width) / 2
        $window.Top = $area.Top + ($area.Height - $window.Height) / 2
    }
    [void]$ui.NewPassword.Focus()
    $ui.Page.ScrollToTop()
    $timer.Start()
    Update-RotationClock
}

function Read-RotationResponse {
    $line = [Console]::In.ReadLine()
    if (-not $line) { throw 'Parent closed' }
    return ConvertFrom-Json -InputObject $line
}

function Invoke-RotationStep {
    if ($script:stage -eq 'start') {
        $request = @{ action = 'start' }
    } elseif ($script:stage -eq 'current') {
        $code = $ui.CurrentCode.Password -replace '\s',''
        if (-not $ui.CurrentPassword.Password.Length -or $code -notmatch '^[0-9]{6}$') {
            Show-RotationError 'Enter your current password and a fresh six-digit code.'
            return
        }
        $request = @{ action = 'verify'; password = $ui.CurrentPassword.Password; code = $code }
    } elseif ($script:stage -eq 'replace') {
        Update-RotationClock
        if ($script:stage -ne 'replace') { return }
        $code = $ui.NewCode.Password -replace '\s',''
        if ($ui.NewPassword.Password.Length -lt 15) {
            Show-RotationError 'Choose a new password with 15 to 128 characters.'
            return
        }
        if (-not [string]::Equals($ui.NewPassword.Password, $ui.ConfirmPassword.Password, [StringComparison]::Ordinal)) {
            Show-RotationError 'The new passwords do not match. Check both entries.'
            return
        }
        if ($code -notmatch '^[0-9]{6}$') {
            Show-RotationError 'Enter the six digits from your new authenticator entry.'
            return
        }
        $request = @{ action = 'replace'; password = $ui.NewPassword.Password; confirm = $ui.ConfirmPassword.Password; code = $code }
    } else { return }

    $ui.NextButton.IsEnabled = $false
    $ui.Notice.Visibility = 'Collapsed'
    Clear-RotationInputs
    try {
        [Console]::Out.WriteLine((ConvertTo-Json -InputObject $request -Compress))
        [Console]::Out.Flush()
        $request.Clear()
        $code = $null
        $reply = Read-RotationResponse
        if ($reply.stage -eq 'blocked') {
            Complete-RotationForm 'blocked' $reply.message
        } elseif ($reply.stage -eq $script:stage -and $reply.message) {
            Show-RotationError $reply.message
        } elseif ($script:stage -in 'current','start' -and $reply.stage -eq 'replace') {
            Show-RotationEnrollment $reply
        } elseif ($script:stage -eq 'replace' -and $reply.stage -eq 'done') {
            if ($script:dockerSetup) {
                Complete-RotationForm 'done' 'Wait for the next Docker code. Sign in at https://localhost:8443 with admin@bhumi.local and your Docker password. Keep both Windows and Docker entries. Never bypass a certificate warning.'
            } else {
                Complete-RotationForm 'done' 'All sessions have ended. Wait for the next fresh code, then sign in with your new password and authenticator. Remove the old entry only after sign-in succeeds.'
            }
        } else { throw 'Unexpected reply' }
    } finally {
        $ui.NextButton.IsEnabled = $true
    }
}

$timer.Add_Tick({ Update-RotationClock })
$ui.NextButton.Add_Click({
    try { Invoke-RotationStep }
    catch { Complete-RotationForm 'blocked' 'The register could not confirm the change. Keep both authenticator entries until you verify your sign-in.' }
})
$ui.CloseButton.Add_Click({ $window.Close() })
$window.Add_Closing({ Clear-RotationForm })
$window.Add_SourceInitialized({
    try {
        $handle = [Windows.Interop.WindowInteropHelper]::new($window).Handle
        [void][BhumiWindowPrivacy]::SetWindowDisplayAffinity($handle, 0x11)
    } catch { }
})
$window.Add_ContentRendered({
    $window.Topmost = $true
    [void]$window.Activate()
    $window.Topmost = $false
    if ($script:stage -eq 'current') { [void]$ui.CurrentPassword.Focus() }
    if ($script:stage -eq 'start') { [void]$ui.NextButton.Focus() }
})
$initial = Read-RotationResponse
$script:dockerSetup = $initial.environment -eq 'docker'
if ($script:dockerSetup) {
    $window.Title='BhumiSetu | Docker administrator setup'
    $ui.EnvironmentName.Text='Docker administrator'
}
if ($initial.stage -eq 'current' -and $initial.email) {
    $ui.Account.Text = $initial.email
} elseif ($script:dockerSetup -and $initial.stage -eq 'start') {
    $script:stage='start'
    $ui.Step.Text = 'PRIVATE SETUP   /   LOCALHOST:8443'
    $ui.Heading.Text = 'Set up Docker sign-in'
    $ui.Hint.Text = "Create the first Docker administrator for admin@bhumi.local. Your Windows account will stay separate.`n`nHave your authenticator ready and choose a different password. Close screen sharing before continuing.`n`nWhen you start, any previous Docker setup invitation is replaced. You have 15 minutes to confirm the new entry."
    $ui.CurrentPanel.Visibility = 'Collapsed'
    $ui.NextButton.Content = '_Start private setup'
} elseif ($initial.stage -eq 'blocked') {
    Complete-RotationForm 'blocked' $initial.message
} else { exit 1 }
$initial = $null
[void]$window.ShowDialog()
